import { useState, useCallback, useEffect, useRef } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, File, FileText, AlertCircle, Activity, ChevronRight, MessageSquare, Send, ShieldAlert, CheckCircle2, X, HeartPulse } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import apiClient from "@/api/apiClient";

// --- Types ---
type Biomarker = {
  name: string;
  value: string | number;
  unit: string;
  reference_range?: string;
  status: "NORMAL" | "HIGH" | "LOW" | "CRITICAL";
};

type UploadResponse = {
  report_id: string;
  extracted_text: string;
  pages: number;
  char_count: number;
  biomarkers_detected: Biomarker[];
};

type ExplainResponse = {
  explanation: string;
  biomarkers: Biomarker[];
  risk_summary: { critical_count: number; high_count: number; low_count: number; normal_count: number };
  sources_used: number;
  disclaimer: string;
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  sources_used?: number;
};

// --- Components ---

function DisclaimerBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem("disclaimer_dismissed");
    if (!dismissed) setIsVisible(true);
  }, []);

  const dismiss = () => {
    sessionStorage.setItem("disclaimer_dismissed", "true");
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="bg-yellow-50 border-b border-yellow-200 p-4">
      <div className="container mx-auto flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
          <p className="text-sm text-yellow-800">
            <strong>Medical Disclaimer:</strong> ClearLabs provides AI-generated explanations of lab results for informational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult your physician.
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={dismiss} className="text-yellow-800 hover:bg-yellow-100 shrink-0">
          <X className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

export default function Explainer() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [reportData, setReportData] = useState<UploadResponse | null>(null);
  
  const [isExplaining, setIsExplaining] = useState(false);
  const [explainData, setExplainData] = useState<ExplainResponse | null>(null);
  
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatting, setIsChatting] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatHistory, isChatting]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (!selectedFile) return;

    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error("File is too large. Maximum size is 10MB.");
      return;
    }

    setFile(selectedFile);
    setIsUploading(true);
    setUploadProgress(10); // Fake initial progress

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const progressInterval = setInterval(() => {
        setUploadProgress((p) => Math.min(p + 10, 90));
      }, 500);

      const response = await apiClient.post<UploadResponse>("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      clearInterval(progressInterval);
      setUploadProgress(100);
      setReportData(response.data);
      setTimeout(() => setStep(2), 500);
      toast.success("Report uploaded successfully!");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload report. Please try again.");
      setFile(null);
    } finally {
      setIsUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    multiple: false,
    disabled: isUploading,
  });

  const handleExplain = async () => {
    if (!reportData?.extracted_text) return;
    
    setIsExplaining(true);
    try {
      const response = await apiClient.post<ExplainResponse>("/explain", {
        report_text: reportData.extracted_text
      });
      setExplainData(response.data);
      setStep(3);
    } catch (error) {
      console.error("Explain error:", error);
      toast.error("Failed to generate explanation. Please try again.");
    } finally {
      setIsExplaining(false);
    }
  };

  const handleSendChat = async (question: string) => {
    if (!question.trim() || !reportData?.extracted_text) return;

    const newChatHistory = [...chatHistory, { role: "user" as const, content: question }];
    setChatHistory(newChatHistory);
    setChatInput("");
    setIsChatting(true);

    try {
      const response = await apiClient.post<{ answer: string; sources_used: number }>("/chat", {
        report_text: reportData.extracted_text,
        question: question,
        chat_history: chatHistory
      });

      setChatHistory([
        ...newChatHistory,
        { role: "assistant", content: response.data.answer, sources_used: response.data.sources_used }
      ]);
    } catch (error) {
      console.error("Chat error:", error);
      toast.error("Failed to send message.");
      // Revert user message on failure
      setChatHistory(chatHistory);
    } finally {
      setIsChatting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "NORMAL": return "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/50";
      case "HIGH": return "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800/50";
      case "LOW": return "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800/50";
      case "CRITICAL": return "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50";
      default: return "bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-slate-50 dark:bg-background">
      <DisclaimerBanner />
      
      <div className="container max-w-5xl mx-auto px-4 py-8 flex-1 flex flex-col">
        
        {/* Stepper Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 dark:bg-slate-800 -z-10 rounded-full"></div>
            {[
              { num: 1, label: "Upload" },
              { num: 2, label: "Review" },
              { num: 3, label: "Explain" },
              { num: 4, label: "Chat" }
            ].map((s) => (
              <div key={s.num} className="flex flex-col items-center gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${
                  step >= s.num 
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                    : "bg-slate-100 dark:bg-slate-800 text-muted-foreground border-2 border-slate-200 dark:border-slate-700"
                }`}>
                  {step > s.num ? <CheckCircle2 className="w-5 h-5" /> : s.num}
                </div>
                <span className={`text-xs font-medium ${step >= s.num ? "text-foreground" : "text-muted-foreground"}`}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 flex flex-col relative">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: UPLOAD */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="flex-1 flex flex-col items-center justify-center py-12"
              >
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-foreground mb-3">Upload your Lab Report</h2>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Securely upload your PDF lab results. We'll extract the data and provide a clear, easy-to-understand explanation.
                  </p>
                </div>

                <div 
                  {...getRootProps()} 
                  className={`w-full max-w-2xl border-3 border-dashed rounded-3xl p-12 transition-all duration-300 cursor-pointer flex flex-col items-center justify-center min-h-[300px] bg-white dark:bg-slate-900/50 ${
                    isDragActive ? "border-primary bg-primary/5 scale-[1.02]" : "border-border hover:border-primary/50 hover:bg-slate-50 dark:hover:bg-slate-800"
                  } ${isUploading ? "pointer-events-none opacity-80" : ""}`}
                  data-testid="dropzone-upload"
                >
                  <input {...getInputProps()} />
                  
                  {isUploading ? (
                    <div className="flex flex-col items-center w-full max-w-xs">
                      <File className="w-16 h-16 text-primary mb-6 animate-pulse" />
                      <h3 className="text-lg font-medium text-foreground mb-4">Processing {file?.name}...</h3>
                      <Progress value={uploadProgress} className="h-2 w-full mb-2" />
                      <p className="text-sm text-muted-foreground text-center mt-2">Extracting medical text securely. This may take a moment.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-center">
                      <motion.div
                        animate={{ y: [0, -10, 0] }}
                        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                        className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 text-primary"
                      >
                        <UploadCloud className="w-10 h-10" />
                      </motion.div>
                      <h3 className="text-xl font-bold text-foreground mb-2">Drag & drop your PDF here</h3>
                      <p className="text-muted-foreground mb-6">or click to browse from your device</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground/80 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
                        <AlertCircle className="w-3.5 h-3.5" /> Max file size: 10MB
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* STEP 2: REVIEW */}
            {step === 2 && reportData && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="flex-1 flex flex-col"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">Data Extracted Successfully</h2>
                    <p className="text-muted-foreground">We found {reportData.biomarkers_detected.length} biomarkers in your report.</p>
                  </div>
                  <Button onClick={handleExplain} disabled={isExplaining} size="lg" className="rounded-full px-6" data-testid="button-explain">
                    {isExplaining ? (
                      "Analyzing..."
                    ) : (
                      <>Explain my results <ChevronRight className="ml-2 w-4 h-4" /></>
                    )}
                  </Button>
                </div>

                <div className="grid md:grid-cols-2 gap-6 flex-1 min-h-0">
                  <Card className="flex flex-col shadow-md border-border/50">
                    <CardHeader className="bg-slate-50 dark:bg-slate-900/50 rounded-t-xl pb-4 border-b">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Activity className="w-5 h-5 text-primary" /> Detected Biomarkers
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-hidden flex flex-col">
                      <ScrollArea className="flex-1 p-4">
                        <div className="flex flex-wrap gap-2">
                          {reportData.biomarkers_detected.map((bm, i) => (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.05 }}
                              className={`px-3 py-2 rounded-lg border text-sm flex flex-col gap-1 ${getStatusColor(bm.status)}`}
                            >
                              <div className="font-semibold">{bm.name}</div>
                              <div className="flex items-end justify-between gap-4">
                                <span className="font-mono">{bm.value} <span className="text-xs opacity-70">{bm.unit}</span></span>
                                {bm.reference_range && <span className="text-[10px] opacity-70">Ref: {bm.reference_range}</span>}
                              </div>
                            </motion.div>
                          ))}
                          {reportData.biomarkers_detected.length === 0 && (
                            <p className="text-muted-foreground text-sm italic p-4 text-center w-full">No structured biomarkers detected. We will still analyze the text.</p>
                          )}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>

                  <Card className="flex flex-col shadow-md border-border/50">
                    <CardHeader className="bg-slate-50 dark:bg-slate-900/50 rounded-t-xl pb-4 border-b flex flex-row items-center justify-between space-y-0">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <FileText className="w-5 h-5 text-muted-foreground" /> Raw Text Extracted
                      </CardTitle>
                      <Badge variant="outline" className="font-normal text-xs">{reportData.pages} pages</Badge>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-hidden flex flex-col">
                      <ScrollArea className="flex-1">
                        <div className="p-4 text-xs font-mono text-muted-foreground whitespace-pre-wrap leading-relaxed">
                          {reportData.extracted_text}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            )}

            {/* STEP 3: EXPLAIN */}
            {step === 3 && explainData && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="flex-1 flex flex-col max-w-4xl mx-auto w-full"
              >
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-foreground">Your Results, Explained</h2>
                  <Button onClick={() => setStep(4)} variant="outline" className="rounded-full" data-testid="button-chat">
                    <MessageSquare className="mr-2 w-4 h-4" /> Ask Follow-up Questions
                  </Button>
                </div>

                <div className="flex gap-2 mb-6">
                  <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                    {explainData.risk_summary.critical_count} Critical
                  </Badge>
                  <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                    {explainData.risk_summary.high_count} High
                  </Badge>
                  <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                    {explainData.risk_summary.low_count} Low
                  </Badge>
                  <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                    {explainData.risk_summary.normal_count} Normal
                  </Badge>
                </div>

                <Card className="flex-1 shadow-lg border-primary/10 overflow-hidden flex flex-col bg-white dark:bg-slate-900">
                  <ScrollArea className="flex-1">
                    <div className="p-6 md:p-8 prose prose-slate dark:prose-invert prose-p:leading-relaxed max-w-none">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {explainData.explanation}
                      </ReactMarkdown>
                    </div>
                  </ScrollArea>
                  <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-xs text-muted-foreground max-w-2xl">
                      {explainData.disclaimer}
                    </p>
                    <div className="text-xs font-medium text-slate-500 bg-slate-200/50 dark:bg-slate-800 px-3 py-1 rounded-full whitespace-nowrap">
                      Sources used: {explainData.sources_used}
                    </div>
                  </div>
                </Card>

                <div className="mt-6">
                  <p className="text-sm font-medium text-muted-foreground mb-3">Suggested questions to ask:</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "What dietary changes should I make based on this?",
                      "Are there any markers here I should be concerned about?",
                      "Explain my lipid panel in simpler terms.",
                      "When should I get retested?"
                    ].map((q, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setStep(4);
                          handleSendChat(q);
                        }}
                        className="text-sm bg-primary/5 hover:bg-primary/10 text-primary border border-primary/20 px-4 py-2 rounded-full transition-colors text-left"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 4: CHAT */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 flex flex-col max-w-3xl mx-auto w-full h-[calc(100vh-200px)] border rounded-2xl overflow-hidden bg-white dark:bg-slate-900 shadow-xl"
              >
                <div className="bg-primary text-primary-foreground p-4 flex items-center justify-between shadow-sm z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                      <HeartPulse className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-medium leading-none">ClearLabs Assistant</h3>
                      <p className="text-xs text-primary-foreground/80 mt-1">Discussing your uploaded lab report</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setStep(3)} className="text-primary-foreground hover:bg-white/20 hover:text-white">
                    Back to Report
                  </Button>
                </div>

                <ScrollArea className="flex-1 p-4 bg-slate-50 dark:bg-slate-900/50">
                  <div className="flex flex-col gap-4 pb-4">
                    <div className="flex flex-col gap-1 max-w-[85%] self-start">
                      <div className="bg-white dark:bg-slate-800 border p-4 rounded-2xl rounded-tl-sm shadow-sm prose prose-sm dark:prose-invert">
                        <p>Hello! I'm ready to answer any specific questions you have about your lab report. What would you like to know?</p>
                      </div>
                    </div>

                    {chatHistory.map((msg, i) => (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={i}
                        className={`flex flex-col gap-1 max-w-[85%] ${msg.role === "user" ? "self-end" : "self-start"}`}
                      >
                        <div className={`p-4 rounded-2xl shadow-sm prose prose-sm dark:prose-invert ${
                          msg.role === "user" 
                            ? "bg-primary text-primary-foreground rounded-tr-sm prose-p:text-white" 
                            : "bg-white dark:bg-slate-800 border border-border rounded-tl-sm"
                        }`}>
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                        {msg.role === "assistant" && msg.sources_used !== undefined && (
                          <span className="text-[10px] text-muted-foreground ml-2">
                            Refenced {msg.sources_used} medical sources
                          </span>
                        )}
                      </motion.div>
                    ))}
                    
                    {isChatting && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col gap-1 max-w-[85%] self-start"
                      >
                        <div className="bg-white dark:bg-slate-800 border p-4 rounded-2xl rounded-tl-sm shadow-sm flex gap-2 items-center">
                          <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
                        </div>
                      </motion.div>
                    )}
                    <div ref={chatEndRef} />
                  </div>
                </ScrollArea>

                <div className="p-4 bg-white dark:bg-slate-900 border-t">
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendChat(chatInput);
                    }}
                    className="flex items-center gap-2"
                  >
                    <Input
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Ask about your lipid levels, glucose, etc..."
                      className="flex-1 rounded-full bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 h-12 px-4"
                      disabled={isChatting}
                      data-testid="input-chat"
                    />
                    <Button 
                      type="submit" 
                      size="icon" 
                      disabled={!chatInput.trim() || isChatting}
                      className="h-12 w-12 rounded-full shrink-0 shadow-md"
                      data-testid="button-send-chat"
                    >
                      <Send className="w-5 h-5" />
                    </Button>
                  </form>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
