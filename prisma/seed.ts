import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, TaskPriority, TaskStatus } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const daysFromNow = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

const tasks = [
  { title: "Complete Website", description: "Finish the remaining responsive layouts and review them with the client.", status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH, dueDate: daysFromNow(5) },
  { title: "Website accessibility audit", description: "Check keyboard navigation, focus states, and screen-reader labels.", status: TaskStatus.TODO, priority: TaskPriority.HIGH, dueDate: daysFromNow(8) },
  { title: "Website analytics dashboard", description: null, status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, dueDate: null },
  { title: "Draft product launch brief", description: "Summarize positioning, launch milestones, and the owner for each deliverable.", status: TaskStatus.COMPLETED, priority: TaskPriority.MEDIUM, dueDate: daysFromNow(-7) },
  { title: "Review customer feedback", description: "Group feedback from the latest support and interview notes.", status: TaskStatus.COMPLETED, priority: TaskPriority.LOW, dueDate: daysFromNow(-3) },
  { title: "Prepare sprint planning", description: null, status: TaskStatus.IN_PROGRESS, priority: TaskPriority.MEDIUM, dueDate: daysFromNow(1) },
  { title: "Update onboarding guide", description: "Add the new workspace setup flow and troubleshooting notes.", status: TaskStatus.TODO, priority: TaskPriority.LOW, dueDate: daysFromNow(14) },
  { title: "Resolve billing webhook issue", description: "Investigate duplicate subscription events in the staging environment.", status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH, dueDate: daysFromNow(-1) },
  { title: "Refresh email templates", description: null, status: TaskStatus.TODO, priority: TaskPriority.LOW, dueDate: null },
  { title: "Publish monthly report", description: "Validate the final metrics and share the report with stakeholders.", status: TaskStatus.COMPLETED, priority: TaskPriority.HIGH, dueDate: daysFromNow(-10) },
  { title: "Plan team retrospective", description: "Prepare discussion prompts and collect anonymous input before the session.", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, dueDate: daysFromNow(3) },
  { title: "Archive old project assets", description: null, status: TaskStatus.COMPLETED, priority: TaskPriority.LOW, dueDate: null },
];

async function main() {
  await prisma.task.deleteMany();
  await prisma.task.createMany({ data: tasks });
  console.log(`Seeded ${tasks.length} tasks.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
