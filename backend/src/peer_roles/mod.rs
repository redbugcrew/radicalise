use axum::{Extension, Json, extract::Path, http::StatusCode, response::IntoResponse};
use sqlx::SqlitePool;
use tracing::info;
use utoipa_axum::{router::OpenApiRouter, routes};

use crate::{
    auth::auth_backend::AuthSession,
    peer_roles::{
        events::PeerRolesEvent,
        peer_roles_repo::{insert_peer_role, update_peer_role as update_peer_role_record},
    },
    realtime::RealtimeState,
    shared::{
        entities::{PeerRole, PeerRoleId, ProjectId},
        events::AppEvent,
    },
};

pub use self::assignments::{AssignPeerRolesError, assign_interval_peer_roles};

mod algorithms;
mod assignments;
pub mod enrollments_repo;
pub mod events;
mod match_results;
pub mod peer_roles_repo;

pub fn router() -> OpenApiRouter {
    OpenApiRouter::new()
        .routes(routes!(create_peer_role))
        .routes(routes!(update_peer_role))
}

#[utoipa::path(
    post,
    path = "/",
    request_body(content = PeerRole, content_type = "application/json"),
    params(
        ("project_id" = i64, Path, description = "Project ID")
    ),
    responses(
        (status = CREATED, body = Vec<AppEvent>),
        (status = BAD_REQUEST, body = String),
        (status = INTERNAL_SERVER_ERROR, body = String),
    ),
)]
async fn create_peer_role(
    Path(project_id): Path<i64>,
    Extension(pool): Extension<SqlitePool>,
    Extension(realtime_state): Extension<RealtimeState>,
    auth_session: AuthSession,
    axum::extract::Json(data): axum::extract::Json<PeerRole>,
) -> impl IntoResponse {
    let project_id = ProjectId::new(project_id);
    info!("Creating peer role: {:?} for project {:?}", data, project_id);

    match insert_peer_role(&data, project_id, &pool).await {
        Ok(peer_role) => {
            let event = broadcast_peer_role_update_event(auth_session, &realtime_state, peer_role).await;
            (StatusCode::OK, Json(vec![event])).into_response()
        }
        Err(err) => {
            tracing::error!("Failed to create peer role: {}", err);
            (StatusCode::INTERNAL_SERVER_ERROR, "Failed to create peer role").into_response()
        }
    }
}

#[utoipa::path(
    put,
    path = "/{peer_role_id}",
    request_body(content = PeerRole, content_type = "application/json"),
    params(
        ("project_id" = i64, Path, description = "Project ID"),
        ("peer_role_id" = i64, Path, description = "Circle ID")
    ),
    responses(
        (status = OK, body = Vec<AppEvent>),
        (status = BAD_REQUEST, body = String),
        (status = INTERNAL_SERVER_ERROR, body = String),
    ),
)]
async fn update_peer_role(
    Path((project_id, peer_role_id)): Path<(i64, i64)>,
    Extension(pool): Extension<SqlitePool>,
    Extension(realtime_state): Extension<RealtimeState>,
    auth_session: AuthSession,
    axum::extract::Json(data): axum::extract::Json<PeerRole>,
) -> impl IntoResponse {
    tracing::info!(
        "Updating peer role with ID {} and project ID {}: {:?}",
        peer_role_id,
        project_id,
        data
    );

    match update_peer_role_record(PeerRoleId::new(peer_role_id), ProjectId::new(project_id), &data, &pool).await {
        Ok(peer_role) => {
            let event = broadcast_peer_role_update_event(auth_session, &realtime_state, peer_role).await;
            (StatusCode::OK, Json(vec![event])).into_response()
        }
        Err(err) => {
            tracing::error!("Failed to update peer role: {}", err);
            (StatusCode::INTERNAL_SERVER_ERROR, "Failed to update peer role").into_response()
        }
    }
}

async fn broadcast_peer_role_update_event(auth_session: AuthSession, realtime_state: &RealtimeState, peer_role: PeerRole) -> AppEvent {
    let event = AppEvent::PeerRolesEvent(PeerRolesEvent::PeerRoleUpdated(peer_role));
    let realtime_state = realtime_state.clone();

    realtime_state.broadcast_app_event(Some(auth_session), event.clone()).await;

    event
}
