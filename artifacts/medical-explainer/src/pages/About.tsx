import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Info, ShieldAlert } from "lucide-react";

export default function About() {
  return (
    <div className="flex flex-col min-h-[100dvh]">
      <section className="py-20 bg-primary/5">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">About ClearLabs</h1>
            <p className="text-xl text-muted-foreground">Democratizing medical understanding through compassionate AI.</p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 container mx-auto px-4 max-w-3xl">
        <div className="prose prose-slate dark:prose-invert prose-lg max-w-none">
          <h2>Our Mission</h2>
          <p>
            Receiving lab results can be a stressful experience, often made worse by dense medical jargon and a lack of immediate context. ClearLabs was built to bridge the gap between getting your results and discussing them with your doctor.
          </p>
          <p>
            We believe that every patient deserves to understand their own health data. Our tool acts as a knowledgeable companion that translates clinical terms into plain, accessible language.
          </p>

          <h2>How It Works</h2>
          <p>
            ClearLabs uses an advanced Retrieval-Augmented Generation (RAG) system combined with state-of-the-art Large Language Models (LLMs). When you upload a report:
          </p>
          <ol>
            <li>We securely parse the text from your PDF.</li>
            <li>We identify key biomarkers (like Glucose, Cholesterol, or White Blood Cell count).</li>
            <li>Our AI analyzes these markers against established medical knowledge to provide a clear, supportive summary.</li>
            <li>You can then chat directly with the AI to ask follow-up questions about your specific results.</li>
          </ol>

          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700/50 p-6 rounded-2xl my-8">
            <div className="flex items-center gap-3 mb-4">
              <ShieldAlert className="w-6 h-6 text-yellow-600 dark:text-yellow-500" />
              <h3 className="m-0 text-yellow-800 dark:text-yellow-500 text-xl">Important Medical Disclaimer</h3>
            </div>
            <p className="text-yellow-800 dark:text-yellow-200/80 mb-0">
              ClearLabs is an informational tool, <strong>not a diagnostic device</strong>. The AI interpretations provided are based on general medical knowledge and should never replace the guidance of a qualified healthcare professional. Do not alter any medications or treatments based on this tool. Always consult your doctor regarding your lab results.
            </p>
          </div>

          <h2>Privacy First</h2>
          <p>
            Your health data is intensely personal. We have engineered ClearLabs so that <strong>no data is stored</strong>. The PDF you upload is processed in memory to generate the explanation and is immediately discarded when your session ends. We do not use your personal health information to train our models.
          </p>
        </div>

        <div className="mt-16 text-center">
          <Link href="/explainer">
            <Button size="lg" className="rounded-full h-14 px-8" data-testid="button-try-now-about">
              Try ClearLabs Now
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
