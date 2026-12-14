import { useDispatch, useSelector, useStore } from "react-redux"
import { configureStore } from "@reduxjs/toolkit"
import projectReducer, { projectLoaded, projectUpdated } from "./project"
import circlesReducer, { circlesLoaded, circleUpdated } from "./circles"
import peopleReducer, { peopleLoaded, personUpdated } from "./people"
import intervalsReducer, { intervalsLoaded, intervalCreated } from "./intervals"
import currentIntervalReducer, {
  circleInvolvementUpdated,
  crewStateUpdated,
  currentIntervalLoaded,
  personIntervalDataChanged,
} from "./current_interval"
import crewsReducer, { crewsLoaded, crewUpdated } from "./crews"
import eventTemplatesReducer, { eventTemplatesLoaded, eventTemplateUpdated } from "./event_templates"
import eventsReducer, { eventsLoaded, eventUpdated, singleAttendanceUpdate } from "./events"
import meReducer, { meLoaded } from "./me"
import peerRolesReducer, { peerRolesLoaded, peerRoleUpdated } from "./peer_roles"
import { getApi } from "../api"
import { redirect } from "react-router-dom"
import type {
  AppEvent,
  CalendarEventAttendancesEvent,
  CalendarEventsEvent,
  ProjectEvent,
  CrewsEvent,
  EventTemplatesEvent,
  IntervalsEvent,
  MeEvent,
  PeopleEvent,
  CirclesEvent,
  PeerRolesEvent,
} from "../api/Api"

const store = configureStore({
  reducer: {
    project: projectReducer,
    circles: circlesReducer,
    people: peopleReducer,
    intervals: intervalsReducer,
    currentInterval: currentIntervalReducer,
    crews: crewsReducer,
    me: meReducer,
    eventTemplates: eventTemplatesReducer,
    events: eventsReducer,
    peerRoles: peerRolesReducer,
  },
})

export type AppStore = typeof store
export type RootState = ReturnType<AppStore["getState"]>
export type AppDispatch = AppStore["dispatch"]

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
export const useAppStore = useStore.withTypes<AppStore>()

// const initialDataLoaded = (data: any) => ({
//   type: "initialDataLoaded",
//   payload: data,
// });

async function loadProjectData(projectId: number, store: AppStore, api: ReturnType<typeof getApi>): Promise<Response | null> {
  return api.api
    .getProjectState(projectId)
    .then((response) => {
      store.dispatch(circlesLoaded(response.data.circles))
      store.dispatch(peopleLoaded(response.data.people))
      store.dispatch(crewsLoaded(response.data.crews))
      store.dispatch(intervalsLoaded(response.data.intervals))
      store.dispatch(currentIntervalLoaded(response.data.current_interval_data || null))
      store.dispatch(projectLoaded(response.data.project))
      store.dispatch(eventTemplatesLoaded(response.data.event_templates))
      store.dispatch(eventsLoaded(response.data.calendar_events))
      store.dispatch(peerRolesLoaded(response.data.peer_roles))

      return null
    })
    .catch((error) => {
      if (error.response.status === 401) {
        console.error("Unauthorized:", error)
        return redirect("/auth/login")
      } else {
        console.error("Error loading initial data:", error)
        return null
      }
    })
}

async function loadMeData(projectId: number, store: AppStore, api: ReturnType<typeof getApi>): Promise<Response | null> {
  return api.api
    .getMyState(projectId)
    .then((response) => {
      store.dispatch(meLoaded(response.data))
      return null
    })
    .catch((error) => {
      if (error.response.status === 401) {
        console.error("Unauthorized:", error)
        return redirect("/auth/login")
      } else {
        console.error("Error loading 'me' data:", error)
        return null
      }
    })
}

export async function loadInitialProjectData(projectId: number): Promise<boolean> {
  const api = getApi()

  const dataHasLoaded = store.getState().project?.id == projectId

  if (dataHasLoaded) {
    return true
  } else {
    console.log("Loading initial data from API for project", projectId, "...")
    return loadMeData(projectId, store, api)
      .then(() => loadProjectData(projectId, store, api))
      .then(() => true)
  }
}

export async function handleMeEvent(event: MeEvent) {
  if (event.IntervalDataChanged) {
    store.dispatch(personIntervalDataChanged(event.IntervalDataChanged))
  }
}

export async function handleIntervalsEvent(event: IntervalsEvent) {
  const currentProjectId = store.getState().project?.id
  if (!currentProjectId) return

  if ("IntervalCreated" in event && event.IntervalCreated) {
    store.dispatch(intervalCreated(event.IntervalCreated))
  } else if ("IntervalStarted" in event && event.IntervalStarted) {
    // For simplicity, we'll just reload all interval data when an interval starts
    loadProjectData(currentProjectId, store, getApi())
  }
}

export async function handleCrewsEvent(event: CrewsEvent) {
  if (event.CrewUpdated) {
    store.dispatch(crewUpdated(event.CrewUpdated))
  }
}

export async function handleProjectEvent(event: ProjectEvent) {
  if ("ProjectUpdated" in event && event.ProjectUpdated) {
    store.dispatch(projectUpdated(event.ProjectUpdated))
  } else if ("CircleInvolvementUpdated" in event && event.CircleInvolvementUpdated) {
    store.dispatch(circleInvolvementUpdated(event.CircleInvolvementUpdated))
  } else if ("CrewStateUpdated" in event && event.CrewStateUpdated) {
    store.dispatch(crewStateUpdated(event.CrewStateUpdated))
  }
}

export async function handlePeopleEvent(event: PeopleEvent) {
  if (event.PersonUpdated) {
    store.dispatch(personUpdated(event.PersonUpdated))
  }
}

export async function handleEventTemplatesEvent(event: EventTemplatesEvent) {
  if (event.EventTemplateUpdated) {
    store.dispatch(eventTemplateUpdated(event.EventTemplateUpdated))
  }
}

export async function handleEventsEvent(event: CalendarEventsEvent) {
  if (event.CalendarEventUpdated) {
    store.dispatch(eventUpdated(event.CalendarEventUpdated))
  }
}

export async function handleCalendarEventAttendancesEvent(event: CalendarEventAttendancesEvent) {
  if (event.CalendarEventAttendanceUpdated) {
    store.dispatch(singleAttendanceUpdate(event.CalendarEventAttendanceUpdated))
  }
}

export async function handleCirclesEvent(event: CirclesEvent) {
  if (event.CircleUpdated) {
    store.dispatch(circleUpdated(event.CircleUpdated))
  }
}

export async function handlePeerRolesEvent(event: PeerRolesEvent) {
  if (event.PeerRoleUpdated) {
    store.dispatch(peerRoleUpdated(event.PeerRoleUpdated))
  }
}

export async function handleAppEvent(event: AppEvent) {
  console.log("Handling AppEvent:", event)

  if ("MeEvent" in event && event.MeEvent) {
    handleMeEvent(event.MeEvent)
  } else if ("IntervalsEvent" in event && event.IntervalsEvent) {
    handleIntervalsEvent(event.IntervalsEvent)
  } else if ("CrewsEvent" in event && event.CrewsEvent) {
    handleCrewsEvent(event.CrewsEvent)
  } else if ("ProjectEvent" in event && event.ProjectEvent) {
    handleProjectEvent(event.ProjectEvent)
  } else if ("PeopleEvent" in event && event.PeopleEvent) {
    handlePeopleEvent(event.PeopleEvent)
  } else if ("EventTemplatesEvent" in event && event.EventTemplatesEvent) {
    handleEventTemplatesEvent(event.EventTemplatesEvent)
  } else if ("CalendarEventsEvent" in event && event.CalendarEventsEvent) {
    handleEventsEvent(event.CalendarEventsEvent)
  } else if ("CalendarEventAttendancesEvent" in event && event.CalendarEventAttendancesEvent) {
    handleCalendarEventAttendancesEvent(event.CalendarEventAttendancesEvent)
  } else if ("CirclesEvent" in event && event.CirclesEvent) {
    handleCirclesEvent(event.CirclesEvent)
  } else if ("PeerRolesEvent" in event && event.PeerRolesEvent) {
    handlePeerRolesEvent(event.PeerRolesEvent)
  } else {
    console.warn("Unknown event type:", event)
  }
}

export async function handleAppEvents(events: AppEvent[]) {
  events.forEach(handleAppEvent)
}

export interface OwnedAppEvent {
  author_id: number
  event: AppEvent
}

export async function handleOwnedAppEvent(current_user_id: number, event: OwnedAppEvent) {
  if (event.author_id !== current_user_id) {
    handleAppEvent(event.event)
  } else {
    console.log("Ignoring event authored by the current user:", event.author_id)
  }
}

export default store
