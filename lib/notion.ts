import "server-only";

type NotionDatabase = {
  name: string;
  id: string;
};

export type NotionDatabaseCheck = {
  name: string;
  accessible: boolean;
};

export type NotionVerification =
  | { configured: false }
  | {
      configured: true;
      success: boolean;
      databases: NotionDatabaseCheck[];
    };

function configurationNotion():
  | { configured: false }
  | { configured: true; token: string; databases: NotionDatabase[] } {
  const token = process.env.NOTION_TOKEN?.trim();
  const communitiesId = process.env.NOTION_COMMUNITIES_DB_ID?.trim();
  const eventsId = process.env.NOTION_EVENTS_DB_ID?.trim();

  if (!token || !communitiesId || !eventsId) return { configured: false };
  return {
    configured: true,
    token,
    databases: [
      { name: "Communautés", id: communitiesId },
      { name: "Événements", id: eventsId },
    ],
  };
}

export async function verifierNotion(): Promise<NotionVerification> {
  const configuration = configurationNotion();
  if (!configuration.configured) return { configured: false };

  const databases = await Promise.all(
    configuration.databases.map(async ({ name, id }) => {
      try {
        const response = await fetch(
          `https://api.notion.com/v1/databases/${encodeURIComponent(id)}`,
          {
            headers: {
              Authorization: `Bearer ${configuration.token}`,
              "Notion-Version": "2022-06-28",
            },
            cache: "no-store",
          },
        );
        if (!response.ok) {
          console.error("Échec de vérification d’une base Notion", {
            base: name,
            status: response.status,
          });
        }
        return { name, accessible: response.ok };
      } catch {
        console.error("Échec de connexion à Notion", { base: name });
        return { name, accessible: false };
      }
    }),
  );

  return {
    configured: true,
    success: databases.every((database) => database.accessible),
    databases,
  };
}
