import type { Metadata } from "next";
import { Suspense } from "react";

import { BugSwitch } from "@/components/bug-switch";
import { WakingUp } from "@/components/waking-up";
import { BUGS } from "@/lib/bugs";
import { currentLanguage } from "@/lib/current-language";
import { dictionaries } from "@/lib/dictionaries";
import type { Language } from "@/lib/languages";
import { getBag } from "@/lib/shop-api";

export async function generateMetadata(): Promise<Metadata> {
  return { title: dictionaries[await currentLanguage()].bugs.title };
}

async function Switches({ language }: { language: Language }) {
  const bag = await getBag(language);
  return (
    <ul className="bug-list">
      {BUGS.map((bug) => (
        <BugSwitch
          key={bug}
          bug={bug}
          on={!!bag?.bugs.includes(bug)}
          words={dictionaries[language]}
        />
      ))}
    </ul>
  );
}

export default async function BugsPage() {
  const language = await currentLanguage();
  const words = dictionaries[language].bugs;
  return (
    <div className="wrap bag-page">
      <div className="shop-title">
        <h1 className="display">{words.title}</h1>
        <p className="lead">{words.intro}</p>
      </div>
      <Suspense fallback={<WakingUp language={language} />}>
        <Switches language={language} />
      </Suspense>
      <p>{words.closes}</p>
    </div>
  );
}
