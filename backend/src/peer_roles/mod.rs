use axum::{Extension, extract::Path, http::StatusCode, response::IntoResponse};
use sqlx::SqlitePool;
use tracing::info;
use utoipa_axum::{router::OpenApiRouter, routes};

use crate::{
    auth::auth_backend::AuthSession,
    realtime::RealtimeState,
    shared::{entities::PeerRole, events::AppEvent},
};

pub use self::assignments::{AssignPeerRolesError, assign_interval_peer_roles};

mod algorithms;
mod assignments;
pub mod enrollments_repo;
mod match_results;
pub mod peer_roles_repo;

pub fn router() -> OpenApiRouter {
    OpenApiRouter::new().routes(routes!(create_peer_role))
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
    info!("Creating peer role: {:?}", data);

    (StatusCode::BAD_REQUEST, "Not implemented".to_string())
}
