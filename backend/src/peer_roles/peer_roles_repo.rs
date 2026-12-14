use sqlx::SqlitePool;

use crate::shared::entities::{PeerRole, PeerRoleId, ProjectId};

pub async fn find_all_peer_roles(project_id: ProjectId, pool: &SqlitePool) -> Result<Vec<PeerRole>, sqlx::Error> {
    let rows = sqlx::query_as!(
        PeerRole,
        r#"
        SELECT id, name, summary, circle_id, distribution_type, constrained_by_id, max_intervals
        FROM peer_roles
        WHERE project_id = ?
        "#,
        project_id.id
    )
    .fetch_all(pool)
    .await?;

    Ok(rows)
}

pub async fn insert_peer_role(peer_role: &PeerRole, project_id: ProjectId, pool: &SqlitePool) -> Result<PeerRole, sqlx::Error> {
    let peer_role = sqlx::query_as!(
        PeerRole,
        r#"
        INSERT INTO peer_roles (name, summary, circle_id, distribution_type, constrained_by_id, max_intervals, project_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        RETURNING id AS "id!", name, summary, circle_id, distribution_type, constrained_by_id, max_intervals
        "#,
        peer_role.name,
        peer_role.summary,
        peer_role.circle_id,
        peer_role.distribution_type,
        peer_role.constrained_by_id,
        peer_role.max_intervals,
        project_id.id
    )
    .fetch_one(pool)
    .await?;

    Ok(peer_role)
}

pub async fn update_peer_role(
    peer_role_id: PeerRoleId,
    project_id: ProjectId,
    peer_role: &PeerRole,
    pool: &SqlitePool,
) -> Result<PeerRole, sqlx::Error> {
    sqlx::query!(
        "UPDATE peer_roles
        SET name = ?, summary = ?, circle_id = ?, distribution_type = ?, constrained_by_id = ?, max_intervals = ?
        WHERE id = ? AND project_id = ?",
        peer_role.name,
        peer_role.summary,
        peer_role.circle_id,
        peer_role.distribution_type,
        peer_role.constrained_by_id,
        peer_role.max_intervals,
        peer_role_id.id,
        project_id.id,
    )
    .execute(pool)
    .await?;

    Ok(PeerRole {
        id: peer_role_id.id,
        ..peer_role.clone()
    })
}
