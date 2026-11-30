use utoipa_axum::router::OpenApiRouter;

pub use self::assignments::{AssignPeerRolesError, assign_interval_peer_roles};

mod algorithms;
mod assignments;
pub mod enrollments_repo;
mod match_results;
pub mod peer_roles_repo;

pub fn router() -> OpenApiRouter {
    OpenApiRouter::new()
}

// .routes(routes!(create_peer_role))
