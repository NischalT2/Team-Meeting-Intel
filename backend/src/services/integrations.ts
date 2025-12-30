// Integration services for Slack and GitHub

export interface TaskIntegration {
  id?: string;
  taskId?: string; // For backwards compatibility
  description: string;
  assignee: string;
  deadline?: string | null;
  status: string;
}

export class SlackIntegration {
  private webhookUrl: string | undefined;

  constructor() {
    this.webhookUrl = process.env.SLACK_WEBHOOK_URL;
  }

  async sendTaskNotification(task: TaskIntegration, meetingTitle: string): Promise<boolean> {
    if (!this.webhookUrl) {
      console.warn("Slack webhook URL not configured");
      return false;
    }

    try {
      const statusEmoji = {
        open: "🔵",
        in_progress: "🟡",
        completed: "✅",
      };

      const message = {
        text: `New Task: ${task.description}`,
        blocks: [
          {
            type: "header",
            text: {
              type: "plain_text",
              text: `${statusEmoji[task.status as keyof typeof statusEmoji] || "📋"} New Task`,
            },
          },
          {
            type: "section",
            fields: [
              {
                type: "mrkdwn",
                text: `*Meeting:*\n${meetingTitle}`,
              },
              {
                type: "mrkdwn",
                text: `*Assignee:*\n${task.assignee}`,
              },
              {
                type: "mrkdwn",
                text: `*Status:*\n${task.status}`,
              },
              ...(task.deadline
                ? [
                    {
                      type: "mrkdwn",
                      text: `*Deadline:*\n${task.deadline}`,
                    },
                  ]
                : []),
            ],
          },
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: `*Description:*\n${task.description}`,
            },
          },
        ],
      };

      const response = await fetch(this.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(message),
      });

      return response.ok;
    } catch (error) {
      console.error("Error sending Slack notification:", error);
      return false;
    }
  }
}

export class GitHubIntegration {
  private token: string | undefined;
  private owner: string | undefined;
  private repo: string | undefined;

  constructor() {
    this.token = process.env.GITHUB_TOKEN;
    const repo = process.env.GITHUB_REPO; // Format: "owner/repo"
    if (repo) {
      [this.owner, this.repo] = repo.split("/");
    }
  }

  async createIssue(task: TaskIntegration, meetingTitle: string): Promise<string | null> {
    if (!this.token || !this.owner || !this.repo) {
      console.warn("GitHub integration not fully configured");
      return null;
    }

    try {
      const labels = [];
      if (task.status === "open") labels.push("todo");
      if (task.status === "in_progress") labels.push("in-progress");
      if (task.deadline) labels.push("deadline");

      const body = `**Meeting:** ${meetingTitle}\n**Assignee:** ${task.assignee}\n${
        task.deadline ? `**Deadline:** ${task.deadline}\n` : ""
      }\n${task.description}`;

      const response = await fetch(`https://api.github.com/repos/${this.owner}/${this.repo}/issues`, {
        method: "POST",
        headers: {
          Authorization: `token ${this.token}`,
          Accept: "application/vnd.github.v3+json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: task.description,
          body,
          labels,
          assignees: task.assignee !== "Unassigned" ? [task.assignee] : [],
        }),
      });

      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.statusText}`);
      }

      const issue = await response.json() as { html_url: string };
      return issue.html_url;
    } catch (error) {
      console.error("Error creating GitHub issue:", error);
      return null;
    }
  }
}

export const slackIntegration = new SlackIntegration();
export const githubIntegration = new GitHubIntegration();

