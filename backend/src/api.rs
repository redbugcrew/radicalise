use utoipa_axum::router::OpenApiRouter;

pub fn private_api_router() -> OpenApiRouter {
    OpenApiRouter::new()
        .nest("/projects/{project_id}", private_project_api_router())
        .nest("/my_user", crate::my_user::router())
        .nest("/dev", crate::dev::router())
        .nest("/projects", crate::projects::router())
}

pub fn private_project_api_router() -> OpenApiRouter {
    OpenApiRouter::new()
        .nest("/my_project", crate::my_project::router())
        .nest("/intervals", crate::intervals::router())
        .nest("/crews", crate::crews::router())
        .nest("/people", crate::people::router())
        .nest("/event_templates", crate::event_templates::router())
        .nest("/calendar_events", crate::calendar_events::router())
        .nest("/calendar_event_attendances", crate::calendar_event_attendances::router())
        .nest("/circles", crate::circles::router())
        .nest("/invitations", crate::invitations::router())
        .nest("/my_person", crate::my_person::router())
        .nest("/peer_roles", crate::peer_roles::router())
}

pub fn public_api_router() -> OpenApiRouter {
    OpenApiRouter::new()
        .nest("/public", crate::public::router())
        .nest("/public/projects/{project_slug}", crate::public::project_router())
}
