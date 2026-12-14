use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

#[allow(clippy::enum_variant_names)]
#[derive(Serialize, Deserialize, ToSchema, Debug, Clone)]
pub enum AppEvent {
    MeEvent(crate::my_person::events::MeEvent),
    IntervalsEvent(crate::intervals::events::IntervalsEvent),
    CrewsEvent(crate::crews::events::CrewsEvent),
    ProjectEvent(crate::my_project::events::ProjectEvent),
    PeopleEvent(crate::people::events::PeopleEvent),
    EventTemplatesEvent(crate::event_templates::events::EventTemplatesEvent),
    CalendarEventsEvent(crate::calendar_events::events::CalendarEventsEvent),
    CalendarEventAttendancesEvent(crate::calendar_event_attendances::events::CalendarEventAttendancesEvent),
    CirclesEvent(crate::circles::events::CirclesEvent),
    PeerRolesEvent(crate::peer_roles::events::PeerRolesEvent),
}

#[derive(Serialize, Deserialize, ToSchema, Debug, Clone)]
pub struct AuthoredAppEvent {
    pub author_id: Option<i64>,
    pub event: AppEvent,
}
