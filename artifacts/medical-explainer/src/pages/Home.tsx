import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, CheckCircle2, HeartPulse, Shield, Lock } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-[100dvh]">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden bg-primary/5">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary mb-6 border border-primary/20">
                <HeartPulse className="w-4 h-4" />
                <span className="text-sm font-medium">Your Personal Health Companion</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-6">
                Understand your lab reports in <span className="text-primary">plain English</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed">
                We turn confusing medical jargon and complex lab results into clear, reassuring explanations. Like having a knowledgeable doctor friend by your side.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/explainer">
                  <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-base font-medium rounded-full shadow-lg shadow-primary/25" data-testid="button-try-now-hero">
                    Try ClearLabs Now <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
        
        {/* Background decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-1/4 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl opacity-50"></div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">How it works</h2>
            <p className="text-lg text-muted-foreground">Three simple steps to clarity and peace of mind.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 lg:gap-12 max-w-5xl mx-auto">
            <motion.div 
              className="flex flex-col items-center text-center group"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary/20 transition-all duration-300">
                <FileText className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">1. Upload Report</h3>
              <p className="text-muted-foreground leading-relaxed">Securely drag and drop your PDF lab report. We support most standard formats.</p>
            </motion.div>

            <motion.div 
              className="flex flex-col items-center text-center group"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary/20 transition-all duration-300">
                <HeartPulse className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">2. AI Analysis</h3>
              <p className="text-muted-foreground leading-relaxed">Our advanced medical AI safely extracts and analyzes your biomarkers.</p>
            </motion.div>

            <motion.div 
              className="flex flex-col items-center text-center group"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary/20 transition-all duration-300">
                <CheckCircle2 className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">3. Get Clarity</h3>
              <p className="text-muted-foreground leading-relaxed">Read a clear, compassionate explanation and ask any follow-up questions.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust & Safety Section */}
      <section className="py-24 bg-slate-50 dark:bg-slate-900 border-y border-border">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 md:p-12 shadow-xl shadow-slate-200/50 dark:shadow-none border border-border">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-foreground mb-4">Your Data is Safe</h2>
              <p className="text-lg text-muted-foreground">Built with privacy and security from the ground up.</p>
            </div>
            
            <div className="grid sm:grid-cols-2 gap-8">
              <div className="flex gap-4">
                <div className="mt-1">
                  <Lock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h4 className="text-lg font-bold mb-2">Zero Data Retention</h4>
                  <p className="text-muted-foreground text-sm leading-relaxed">Your PDFs and personal health data are processed in memory and immediately discarded. We don't store your reports.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="mt-1">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h4 className="text-lg font-bold mb-2">Private by Design</h4>
                  <p className="text-muted-foreground text-sm leading-relaxed">No tracking, no selling data. We believe your medical information belongs solely to you and your doctor.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary text-primary-foreground text-center">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">Ready to understand your health?</h2>
          <p className="text-xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto">
            Upload your first lab report today and get the clarity you deserve.
          </p>
          <Link href="/explainer">
            <Button size="lg" variant="secondary" className="h-14 px-8 text-base font-medium rounded-full" data-testid="button-try-now-footer">
              Start Free Analysis
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
