import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CalendarPlus, Copy, FileText, Languages, Loader2, Mic, MicOff, RotateCcw, Scale } from 'lucide-react';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { translateTextAction, answerWhatIfQuestionAction, generateExamplesAction, generateRiskScoreAction, generateContractTimelineAction, generateNegotiationSuggestionsAction } from '@/lib/actions';
import { cn } from '@/lib/utils';
import type { GeneratePlainLanguageSummaryOutput } from '@/ai/flows/generate-plain-language-summary';
import type { GenerateRiskScoreOutput } from '@/ai/flows/generate-risk-score';
import InteractiveText from './interactive-text';
import { ClauseNotes, EmptyNote, LoadingNote, PointList, RiskScale, VoiceControls } from './summary-parts';

type SummaryViewProps = {
  originalText: string;
  summaryData: GeneratePlainLanguageSummaryOutput;
  onReset: () => void;
  agreementType?: string;
  initialRiskScore?: GenerateRiskScoreOutput;
  initialTimeline?: TimelineEvent[];
  initialNegotiationSuggestions?: NegotiationSuggestion[];
  initialExamples?: ExampleItem[];
};

// A small list of common languages for translation
const languages = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'Hindi' },
  { value: 'ml', label: 'Malayalam' },
  { value: 'ta', label: 'Tamil' },
  { value: 'te', label: 'Telugu' },
];

type Scenario = {
  question: string;
  answer: string;
};

type ExampleItem = {
  clause: string;
  example: string;
};

type TimelineEvent = {
  date: string;
  event: string;
};

type NegotiationSuggestion = {
  clause: string;
  suggestion: string;
}

const scenarioSuggestions = [
  'What happens if I terminate the contract early?',
  'What are the penalties for a late payment?',
  'Are there any restrictions on how I can use this?',
  'What does it say about automatic renewals?',
];

const sectionTitle = 'text-xl font-semibold';

const toneVariant: Record<string, BadgeProps['variant']> = {
  Friendly: 'success',
  Neutral: 'secondary',
  Strict: 'destructive',
};

/** The model can return text such as "Within 30 days", which is shown as it is. */
const formatEventDate = (date: string) => {
  const parsed = new Date(date);
  if (isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
};

const SummaryView = ({
  originalText,
  summaryData,
  onReset,
  agreementType,
  initialRiskScore,
  initialTimeline,
  initialNegotiationSuggestions,
  initialExamples
}: SummaryViewProps) => {
  const router = useRouter();
  const [translatedSummary, setTranslatedSummary] = useState<GeneratePlainLanguageSummaryOutput['summary'] | null>(null);
  const [translatedDos, setTranslatedDos] = useState<string[] | null>(null);
  const [translatedDonts, setTranslatedDonts] = useState<string[] | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState('');
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [scenarioQuestion, setScenarioQuestion] = useState('');
  const [isScenarioLoading, setIsScenarioLoading] = useState(false);
  const [examples, setExamples] = useState<ExampleItem[]>(initialExamples || []);
  const [isExamplesLoading, setIsExamplesLoading] = useState(false);
  const [riskScore, setRiskScore] = useState<GenerateRiskScoreOutput | null>(initialRiskScore || null);
  const [isRisksLoading, setIsRisksLoading] = useState(false);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>(initialTimeline || []);
  const [isTimelineLoading, setIsTimelineLoading] = useState(false);
  const [negotiationSuggestions, setNegotiationSuggestions] = useState<NegotiationSuggestion[]>(initialNegotiationSuggestions || []);
  const [isNegotiationLoading, setIsNegotiationLoading] = useState(false);
  const [isDocumentDialogOpen, setIsDocumentDialogOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeVoiceSection, setActiveVoiceSection] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const { toast } = useToast();

  const resetAllTranslations = () => {
    setTranslatedSummary(null);
    setTranslatedDos(null);
    setTranslatedDonts(null);
  };

  const handleCopyDocument = async () => {
    try {
      await navigator.clipboard.writeText(originalText);
      toast({
        title: 'Copied!',
        description: 'Document text copied to clipboard.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Copy Failed',
        description: 'Failed to copy document text.',
      });
    }
  };

  // Language code mapping for speech synthesis
  const getLanguageCode = (langValue: string): string => {
    const langMap: { [key: string]: string } = {
      'en': 'en-US',
      'hi': 'hi-IN',
      'ml': 'ml-IN',
      'ta': 'ta-IN',
      'te': 'te-IN',
    };
    return langMap[langValue] || 'en-US';
  };

  // Generic voice-over function for any section
  const handleGenericVoiceOver = (textContent: string, sectionId: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      toast({
        variant: 'destructive',
        title: 'Not Supported',
        description: 'Text-to-speech is not supported in your browser.',
      });
      return;
    }

    const synth = window.speechSynthesis;

    // If not speaking or different section, start speaking
    if (!isSpeaking && !isPaused) {
      const utterance = new SpeechSynthesisUtterance(textContent);

      // Set language based on current selection or default to English
      const currentLang = targetLanguage || 'en';
      utterance.lang = getLanguageCode(currentLang);

      // Set voice properties
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;

      // Try to find a voice that matches the language
      const voices = synth.getVoices();
      const matchingVoice = voices.find(voice => voice.lang.startsWith(currentLang));
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
        setActiveVoiceSection(sectionId);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
        setActiveVoiceSection(null);
      };

      utterance.onerror = (event) => {
        if (event.error !== 'canceled' && event.error !== 'interrupted') {
          setIsSpeaking(false);
          setIsPaused(false);
          setActiveVoiceSection(null);
          toast({
            variant: 'destructive',
            title: 'Voice-over Failed',
            description: 'There was an error playing the voice-over.',
          });
        }
      };

      synth.speak(utterance);
    }
  };

  const handlePauseResume = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      return;
    }

    const synth = window.speechSynthesis;

    if (isSpeaking && !isPaused) {
      // Pause
      synth.pause();
      setIsPaused(true);
    } else if (isSpeaking && isPaused) {
      // Resume
      synth.resume();
      setIsPaused(false);
    }
  };

  const handleStopVoiceOver = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      return;
    }

    const synth = window.speechSynthesis;

    if (isSpeaking || isPaused) {
      synth.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
      setActiveVoiceSection(null);
    }
  };

  // Speech recognition for voice-to-text
  const handleVoiceToText = () => {
    if (typeof window === 'undefined') {
      return;
    }

    // Check for browser support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast({
        variant: 'destructive',
        title: 'Not Supported',
        description: 'Speech recognition is not supported in your browser. Try Chrome or Edge.',
      });
      return;
    }

    if (isListening && recognition) {
      // Stop listening
      recognition.stop();
      setIsListening(false);
      return;
    }

    // Start listening
    const recognitionInstance = new SpeechRecognition();
    recognitionInstance.continuous = false;
    recognitionInstance.interimResults = false;

    // Set language based on current selection or default to English
    const currentLang = targetLanguage || 'en';
    recognitionInstance.lang = getLanguageCode(currentLang);

    recognitionInstance.onstart = () => {
      setIsListening(true);
      toast({
        title: 'Listening...',
        description: 'Speak your question now.',
      });
    };

    recognitionInstance.onresult = (event: any) => {
      const { transcript } = event.results[0][0];
      setScenarioQuestion(transcript);
    };

    recognitionInstance.onerror = (event: any) => {
      setIsListening(false);
      if (event.error !== 'no-speech') {
        toast({
          variant: 'destructive',
          title: 'Recognition Error',
          description: 'Could not recognize speech. Please try again.',
        });
      }
    };

    recognitionInstance.onend = () => {
      setIsListening(false);
    };

    setRecognition(recognitionInstance);
    recognitionInstance.start();
  };

  const handleTranslate = async () => {
    if (!targetLanguage) {
      toast({
        variant: 'destructive',
        title: 'Select a Language',
        description: 'Please choose a language to translate the summary into.',
      });
      return;
    }

    if (targetLanguage === 'en') {
      resetAllTranslations();
      toast({
        title: 'Language Reset',
        description: 'Content has been reset to original English.'
      });
      return;
    }

    setIsTranslating(true);
    resetAllTranslations();

    const dataToTranslate = {
      summary: summaryData.summary,
      dos: summaryData.dos,
      donts: summaryData.donts,
    };

    const result = await translateTextAction({ data: dataToTranslate, targetLanguage });
    setIsTranslating(false);

    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Translation Failed',
        description: result.error,
      });
    } else if (result.translatedData) {
      const { translatedData } = result;
      setTranslatedSummary(translatedData.summary || null);
      setTranslatedDos(translatedData.dos || null);
      setTranslatedDonts(translatedData.donts || null);

      toast({
        title: 'Translation Complete',
        description: `Content has been translated to ${languages.find(l => l.value === targetLanguage)?.label}.`
      });
    }
  };

  const handleTabChange = async (value: string) => {
    if (value === 'in-simple-terms' && examples.length === 0 && !isExamplesLoading) {
      setIsExamplesLoading(true);
      const result = await generateExamplesAction({ documentText: originalText });
      setIsExamplesLoading(false);
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Example Generation Failed',
          description: result.error,
        });
      } else if (result.examples) {
        setExamples(result.examples);
      }
    } else if (value === 'risks' && !riskScore && !isRisksLoading) {
      setIsRisksLoading(true);
      const result = await generateRiskScoreAction({ documentText: originalText, agreementType });
      setIsRisksLoading(false);
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Risk Analysis Failed',
          description: result.error,
        });
      } else if (result.riskScore) {
        setRiskScore(result.riskScore);
      }
    } else if (value === 'timeline' && timelineEvents.length === 0 && !isTimelineLoading) {
      setIsTimelineLoading(true);
      const result = await generateContractTimelineAction({ documentText: originalText, agreementType });
      setIsTimelineLoading(false);
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Timeline Generation Failed',
          description: result.error,
        });
      } else if (result.timeline) {
        setTimelineEvents(result.timeline);
      }
    } else if (value === 'negotiation' && negotiationSuggestions.length === 0 && !isNegotiationLoading) {
      setIsNegotiationLoading(true);
      const result = await generateNegotiationSuggestionsAction({ documentText: originalText });
      setIsNegotiationLoading(false);
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Negotiation Suggestion Failed',
          description: result.error,
        });
      } else if (result.suggestions) {
        setNegotiationSuggestions(result.suggestions);
      }
    }
  };

  const handleCalendarClick = () => {
    const title = encodeURIComponent('Contract Notice Period Reminder');
    let description = `Reminder: Give ${summaryData.noticePeriod} notice to terminate the agreement.`;

    let calendarUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}`;

    if (summaryData.effectiveDate) {
      const startDate = new Date(summaryData.effectiveDate);

      // Check if the date is valid
      if (!isNaN(startDate.getTime())) {
        const reminderDate = new Date(startDate);

        if (summaryData.noticePeriod?.includes('month')) {
          const months = parseInt(summaryData.noticePeriod, 10) || 0;
          reminderDate.setMonth(reminderDate.getMonth() - months);
        } else if (summaryData.noticePeriod?.includes('day')) {
          const days = parseInt(summaryData.noticePeriod, 10) || 0;
          reminderDate.setDate(reminderDate.getDate() - days);
        }

        // Validate the reminder date is also valid after calculations
        if (!isNaN(reminderDate.getTime())) {
          const dateStr = reminderDate.toISOString().split('T')[0].replace(/-/g, '');
          calendarUrl += `&dates=${dateStr}/${dateStr}`;
        }

        description += `\n\nContract Start Date: ${summaryData.effectiveDate}`;
      } else {
        // Invalid effective date format
        description += `\n\nNote: Please verify the contract start date format (${summaryData.effectiveDate}) and set the correct date for this recurring reminder.`;
      }
    } else {
      description += `\n\nPlease set the correct start date for this recurring reminder.`;
    }

    calendarUrl += `&details=${encodeURIComponent(description)}`;
    calendarUrl += `&recur=RRULE:FREQ=MONTHLY`;

    window.open(calendarUrl, '_blank', 'rel=noopener,noreferrer');
  };

  const handleTimelineEventCalendar = (date: string, event: string) => {
    const title = encodeURIComponent(event);
    const description = encodeURIComponent(`Contract Timeline Event: ${event}`);

    let calendarUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}`;

    try {
      const eventDate = new Date(date);

      // Check if the date is valid
      if (!isNaN(eventDate.getTime())) {
        const dateStr = eventDate.toISOString().split('T')[0].replace(/-/g, '');
        calendarUrl += `&dates=${dateStr}/${dateStr}`;
      }
    } catch (error) {
      console.error('Error parsing date:', error);
    }

    calendarUrl += `&details=${description}`;

    window.open(calendarUrl, '_blank', 'rel=noopener,noreferrer');
  };

  const submitQuestion = async (question: string) => {
    if (!question.trim()) {
      return;
    }

    setIsScenarioLoading(true);
    setScenarioQuestion('');
    const result = await answerWhatIfQuestionAction({ documentText: originalText, question });

    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Scenario Analysis Failed',
        description: result.error,
      });
    } else if (result.answer) {
      setScenarios(prev => [...prev, { question: question, answer: result.answer! }]);
    }
    setIsScenarioLoading(false);
  }

  const handleScenarioSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    submitQuestion(scenarioQuestion);
  };

  const displayedSummary = translatedSummary || summaryData.summary;
  const displayedDos = translatedDos || summaryData.dos;
  const displayedDonts = translatedDonts || summaryData.donts;

  const voice = (sectionId: string, label: string, text: () => string) => (
    <VoiceControls
      label={label}
      isActive={isSpeaking && activeVoiceSection === sectionId}
      isBusy={isSpeaking || isPaused}
      isPaused={isPaused}
      onPlay={() => handleGenericVoiceOver(text(), sectionId)}
      onPauseResume={handlePauseResume}
      onStop={handleStopVoiceOver}
    />
  );

  const facts = [
    { label: 'Effective date', value: summaryData.effectiveDate },
    { label: 'Lock-in period', value: summaryData.lockInPeriod },
    { label: 'Notice period', value: summaryData.noticePeriod, onRemind: handleCalendarClick },
  ].filter(({ value }) => value && value !== 'null');

  const translatedTo = translatedSummary && languages.find(l => l.value === targetLanguage)?.label;

  return (
    <div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="page-title">{agreementType && agreementType !== 'Other' ? agreementType : 'Your document'}</h1>
          <p className="mt-2 text-muted-foreground">Explained in plain language. Check important decisions with a lawyer.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw />
            New document
          </Button>
          <Dialog open={isDocumentDialogOpen} onOpenChange={setIsDocumentDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <FileText />
                View original
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] max-w-4xl">
              <DialogHeader>
                <DialogTitle>Original document</DialogTitle>
                <DialogDescription>The full text, with personal details masked</DialogDescription>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-muted p-5 leading-relaxed">
                {originalText}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={handleCopyDocument}>
                  <Copy />
                  Copy text
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button size="sm" onClick={() => router.push('/lawyers')}>
            <Scale />
            Consult a lawyer
          </Button>
        </div>
      </div>

      <Tabs defaultValue="summary" className="mt-8" onValueChange={handleTabChange}>
        <TabsList>
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="risks">Risk Score</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
          <TabsTrigger value="in-simple-terms">In Simple Terms</TabsTrigger>
          <TabsTrigger value="negotiation">Negotiate</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="mt-8">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
            <div className={cn('min-w-0 break-words', translatedSummary && 'leading-loose')}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className={sectionTitle}>Key points</h2>
                <div className="flex flex-wrap items-center gap-2">
                  <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                    <SelectTrigger className="h-9 w-36" disabled={isTranslating} aria-label="Summary language">
                      <SelectValue placeholder="Language" />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.map(lang => (
                        <SelectItem key={lang.value} value={lang.value}>
                          {lang.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="sm" onClick={handleTranslate} disabled={isTranslating || !targetLanguage}>
                    {isTranslating ? <Loader2 className="animate-spin" /> : <Languages />}
                    {isTranslating ? 'Translating' : 'Translate'}
                  </Button>
                  {voice('summary', 'key points', () =>
                    displayedSummary.map(item => `${item.keyPoint}. ${item.description}`).join('. ')
                  )}
                </div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {translatedTo && `Translated to ${translatedTo}. `}
                Select an underlined term to see what it means.
              </p>

              <div className="mt-6 space-y-6">
                {displayedSummary.map((item, index) => (
                  <div key={index}>
                    <h3 className="mb-1 text-lg font-semibold">{item.keyPoint}</h3>
                    <InteractiveText text={item.description} context={originalText} />
                  </div>
                ))}
              </div>

              {(displayedDos?.length > 0 || displayedDonts?.length > 0) && (
                <section className="mt-12">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className={sectionTitle}>Do&apos;s and don&apos;ts</h2>
                    {voice('dos-donts', "do's and don'ts", () => {
                      const dosText = displayedDos.map((item, i) => `Do number ${i + 1}. ${item}`).join('. ');
                      const dontsText = displayedDonts.map((item, i) => `Don't number ${i + 1}. ${item}`).join('. ');
                      return `Do's. ${dosText}. Don'ts. ${dontsText}`;
                    })}
                  </div>
                  <div className="mt-5 grid gap-8 md:grid-cols-2">
                    <PointList title="Do" items={displayedDos} tone="good" />
                    <PointList title="Don't" items={displayedDonts} tone="bad" />
                  </div>
                </section>
              )}
            </div>

            <aside className="space-y-8 lg:border-l lg:pl-8">
              {facts.length > 0 && (
                <div>
                  <h2 className="font-semibold">Terms to remember</h2>
                  <dl className="mt-4 space-y-4">
                    {facts.map(({ label, value, onRemind }) => (
                      <div key={label}>
                        <dt className="text-sm text-muted-foreground">{label}</dt>
                        <dd className="text-lg font-semibold leading-snug">{value}</dd>
                        {onRemind && (
                          <Button variant="outline" size="sm" className="mt-2" onClick={onRemind}>
                            <CalendarPlus />
                            Add reminder
                          </Button>
                        )}
                      </div>
                    ))}
                  </dl>
                </div>
              )}
              <div>
                <h2 className="font-semibold">Still unsure about something?</h2>
                <p className="mt-1 text-muted-foreground">
                  A verified lawyer can read the document and answer your questions.
                </p>
                <Link href="/lawyers" className="mt-2 inline-block font-medium text-primary underline underline-offset-4">
                  Browse lawyers
                </Link>
              </div>
            </aside>
          </div>
        </TabsContent>

        <TabsContent value="risks" className="mt-8">
          {isRisksLoading && <LoadingNote>Checking the document for risks</LoadingNote>}
          {riskScore && (
            <div className="space-y-12">
              <section className="grid gap-8 rounded-2xl bg-muted p-6 sm:p-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-12">
                <div>
                  <h2 className="font-semibold">Risk score</h2>
                  <p className="mt-2 text-7xl font-semibold leading-none tracking-tight tabular-nums">
                    {riskScore.riskScore}
                    <span className="ml-1 text-xl font-medium tracking-normal text-muted-foreground">/100</span>
                  </p>
                </div>
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <p className="max-w-[60ch] text-lg leading-relaxed">{riskScore.riskSummary}</p>
                    {voice('risks', 'risk analysis', () => {
                      let text = `Risk Score: ${riskScore.riskScore} out of 100. ${riskScore.riskSummary}. `;
                      if (riskScore.scoreBreakdown) {
                        text += `Positive factors: ${riskScore.scoreBreakdown.positive.join('. ')}. `;
                        text += `Negative factors: ${riskScore.scoreBreakdown.negative.join('. ')}. `;
                      }
                      if (riskScore.toneAnalysis?.length > 0) {
                        text += `Tone Analysis: ${riskScore.toneAnalysis.map(t => `${t.clause}. Tone: ${t.tone}. ${t.explanation}`).join('. ')}`;
                      }
                      return text;
                    })}
                  </div>
                  <RiskScale score={riskScore.riskScore} />
                </div>
              </section>

              {riskScore.scoreBreakdown && (
                <section className="grid gap-10 md:grid-cols-2">
                  <PointList title="Works in your favour" items={riskScore.scoreBreakdown.positive} tone="good" />
                  <PointList title="Worth questioning" items={riskScore.scoreBreakdown.negative} tone="bad" />
                </section>
              )}

              {riskScore.toneAnalysis?.length > 0 && (
                <section>
                  <h2 className={sectionTitle}>How the clauses are worded</h2>
                  <ul className="mt-5 space-y-6">
                    {riskScore.toneAnalysis.map((item, index) => (
                      <li key={index} className="grid gap-x-6 gap-y-2 sm:grid-cols-[5rem_minmax(0,1fr)]">
                        <div>
                          <Badge variant={toneVariant[item.tone] ?? 'secondary'}>{item.tone}</Badge>
                        </div>
                        <div className="max-w-[70ch]">
                          <h3 className="font-semibold">{item.clause}</h3>
                          <p className="mt-1 text-muted-foreground">{item.explanation}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
          {!riskScore && !isRisksLoading && <EmptyNote>We couldn&apos;t work out a risk score for this document.</EmptyNote>}
        </TabsContent>

        <TabsContent value="timeline" className="mt-8">
          {isTimelineLoading && <LoadingNote>Looking for dates and deadlines</LoadingNote>}
          {timelineEvents.length > 0 && (
            <ol className="max-w-3xl">
              {timelineEvents.map((item, index) => (
                <li key={index} className="relative border-l-2 border-primary/25 pb-9 pl-8 last:border-transparent last:pb-0">
                  <span aria-hidden="true" className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-primary" />
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold">{formatEventDate(item.date)}</h3>
                      <p className="mt-0.5 text-muted-foreground">{item.event}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                      aria-label={`Add to calendar: ${item.event}`}
                      onClick={() => handleTimelineEventCalendar(item.date, item.event)}
                    >
                      <CalendarPlus />
                      Add
                    </Button>
                  </div>
                </li>
              ))}
            </ol>
          )}
          {timelineEvents.length === 0 && !isTimelineLoading && (
            <EmptyNote>There are no specific dates or deadlines in this document.</EmptyNote>
          )}
        </TabsContent>

        <TabsContent value="scenarios" className="mt-8">
          <div className="max-w-3xl">
            {scenarios.length === 0 && !isScenarioLoading && (
              <>
                <h2 className={sectionTitle}>What would happen if…</h2>
                <p className="mt-1 text-muted-foreground">
                  Ask about a situation and get an answer based on your document.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {scenarioSuggestions.map(suggestion => (
                    <Button
                      key={suggestion}
                      variant="outline"
                      size="sm"
                      className="h-auto min-h-9 whitespace-normal py-1.5 text-left"
                      onClick={() => submitQuestion(suggestion)}
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              </>
            )}

            <div className="space-y-8" aria-live="polite">
              {scenarios.map((scenario, index) => (
                <div key={index}>
                  <p className="ml-auto w-fit max-w-[85%] rounded-2xl bg-primary px-4 py-2.5 text-primary-foreground">
                    {scenario.question}
                  </p>
                  <div className="mt-4 flex items-start justify-between gap-4">
                    <p className="max-w-[65ch] whitespace-pre-wrap leading-relaxed">{scenario.answer}</p>
                    {voice(`scenario-${index}`, 'answer', () => scenario.answer)}
                  </div>
                </div>
              ))}
              {isScenarioLoading && <LoadingNote>Reading your document</LoadingNote>}
            </div>

            <form onSubmit={handleScenarioSubmit} className="mt-8 flex items-center gap-2">
              <div className="relative flex-1">
                <Input
                  type="text"
                  aria-label="Your question"
                  placeholder="What if I move out early?"
                  value={scenarioQuestion}
                  onChange={(e) => setScenarioQuestion(e.target.value)}
                  disabled={isScenarioLoading || isListening}
                  className="h-12 pr-12"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label={isListening ? 'Stop listening' : 'Ask by voice'}
                  className={cn(
                    'absolute right-1.5 top-1.5 h-9 w-9',
                    isListening && 'bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive'
                  )}
                  onClick={handleVoiceToText}
                  disabled={isScenarioLoading}
                >
                  {isListening ? <MicOff /> : <Mic />}
                </Button>
              </div>
              <Button type="submit" size="lg" disabled={isScenarioLoading || !scenarioQuestion.trim()}>
                Ask
              </Button>
            </form>
          </div>
        </TabsContent>

        <TabsContent value="in-simple-terms" className="mt-8">
          {isExamplesLoading && <LoadingNote>Writing everyday examples</LoadingNote>}
          <ClauseNotes
            items={examples.map(({ clause, example }) => ({ clause, note: example }))}
            label="In simple terms"
            renderVoice={(item, index) =>
              voice(`simple-terms-${index}`, 'example', () => `${item.clause}. In simple terms: ${item.note}`)
            }
          />
          {examples.length === 0 && !isExamplesLoading && (
            <EmptyNote>We couldn&apos;t find clauses to explain with an example.</EmptyNote>
          )}
        </TabsContent>

        <TabsContent value="negotiation" className="mt-8">
          {isNegotiationLoading && <LoadingNote>Finding points to negotiate</LoadingNote>}
          <ClauseNotes
            items={negotiationSuggestions.map(({ clause, suggestion }) => ({ clause, note: suggestion }))}
            label="What you could say"
            renderVoice={(item, index) =>
              voice(`negotiate-${index}`, 'suggestion', () => `${item.clause}. Negotiation suggestion: ${item.note}`)
            }
          />
          {negotiationSuggestions.length === 0 && !isNegotiationLoading && (
            <EmptyNote>Nothing in this document stands out as worth negotiating.</EmptyNote>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SummaryView;
