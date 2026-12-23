import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StoryStack } from "@/components/look/StoryStack";
import { YourPage } from "@/components/look/YourPage";
import { DailyThree } from "@/components/look/DailyThree";
import { OpenQuestionsBand } from "@/components/look/OpenQuestions";
import { BigNumber } from "@/components/look/BigNumber";
import { ThirtySecondsPen } from "@/components/look/ThirtySeconds";
import { openQuestionOf } from "@/lib/newsroom";
import { quizDay } from "@/lib/youth-core";
import index from "./index.json";
import articles from "./articles.json";
const items = (index as any).items;
const q = (i: number) => ({ id: "q" + i, kind: "gap", prompt: "Question " + i, options: ["a", "b", "c", "d"], answer: i % 2, explain: "Because.", link: { to: "/story/$id", id: "x" }, linkLabel: "Read" });
const quiz: any = { day: quizDay(), builtAt: "", final: true, ai: false, en: [0, 1, 2, 3, 4].map(q), fr: [0, 1, 2, 3, 4].map(q) };
const open: any = (articles as any[]).map(a => openQuestionOf(a)).filter(Boolean).slice(0, 4);
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={new QueryClient()}>
    <StoryStack items={items.slice(0, 8)} /><YourPage /><DailyThree initial={quiz} /><OpenQuestionsBand initial={open} /><BigNumber items={items} />
    <ThirtySecondsPen id="x" slug="x" title="X" lines={["One.", "Two.", "Three."]} />
  </QueryClientProvider>,
);
