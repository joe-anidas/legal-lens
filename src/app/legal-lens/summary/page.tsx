'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { summarizeDocumentAction, generateRiskScoreAction, generateContractTimelineAction, generateNegotiationSuggestionsAction, generateExamplesAction } from '@/lib/actions';
import type { GeneratePlainLanguageSummaryOutput } from '@/ai/flows/generate-plain-language-summary';
import type { GenerateRiskScoreOutput } from '@/ai/flows/generate-risk-score';

import SummaryView from '@/components/legal-lens/summary-view';
import SummarySkeleton from '@/components/legal-lens/summary-skeleton';
import { useAuth } from '@/components/auth/auth-provider';
import { saveDocumentToHistory, updateDocumentInHistory } from '@/lib/firestore-actions';

function SummaryPageContent() {
  const [isLoading, setIsLoading] = useState(true);
  const [documentText, setDocumentText] = useState('');
  const [summaryData, setSummaryData] = useState<GeneratePlainLanguageSummaryOutput | null>(null);
  const [agreementType, setAgreementType] = useState<string | undefined>();

  // State for pre-fetched analysis data
  const [riskScore, setRiskScore] = useState<GenerateRiskScoreOutput | undefined>();
  const [timeline, setTimeline] = useState<any[] | undefined>();
  const [negotiationSuggestions, setNegotiationSuggestions] = useState<any[] | undefined>();
  const [examples, setExamples] = useState<any[] | undefined>();

  const { toast } = useToast();
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/sign-in');
    }
  }, [user, loading, router]);

  useEffect(() => {
    const processDocument = async () => {
      // Try to load existing summary data from localStorage first
      const savedSummaryData = localStorage.getItem('legalLensSummaryData');
      const savedDocumentText = localStorage.getItem('legalLensDocumentText');
      const savedAgreementType = localStorage.getItem('legalLensAgreementType');

      // Load pre-fetched analysis data
      const savedRiskScore = localStorage.getItem('legalLensRiskScore');
      const savedTimeline = localStorage.getItem('legalLensTimeline');
      const savedNegotiation = localStorage.getItem('legalLensNegotiation');
      const savedExamples = localStorage.getItem('legalLensExamples');

      // If we have saved summary data, use it (for page reloads)
      if (savedSummaryData && savedDocumentText) {
        try {
          const parsedSummary = JSON.parse(savedSummaryData);
          setDocumentText(savedDocumentText);
          setAgreementType(savedAgreementType || undefined);
          setSummaryData(parsedSummary);

          if (savedRiskScore) setRiskScore(JSON.parse(savedRiskScore));
          if (savedTimeline) setTimeline(JSON.parse(savedTimeline));
          if (savedNegotiation) setNegotiationSuggestions(JSON.parse(savedNegotiation));
          if (savedExamples) setExamples(JSON.parse(savedExamples));

          setIsLoading(false);
          return;
        } catch (error) {
          console.error('Error parsing saved summary data:', error);
          // If parsing fails, continue to regenerate
        }
      }

      // If no saved summary, check for document text to process
      let text = savedDocumentText;
      let type = savedAgreementType || undefined;

      if (!text) {
        // No document found, redirect to upload page
        router.push('/legal-lens');
        return;
      }

      setDocumentText(text);
      setAgreementType(type);

      // First, generate just the summary to show the page quickly
      const summaryResult = await summarizeDocumentAction({ documentText: text, agreementType: type });

      if (summaryResult.error) {
        setIsLoading(false);
        toast({
          variant: 'destructive',
          title: 'Summarization Failed',
          description: summaryResult.error,
        });
        router.push('/legal-lens');
        return;
      }

      if (summaryResult.summary) {
        const summary = summaryResult as GeneratePlainLanguageSummaryOutput & { maskedText?: string };
        setSummaryData(summary);

        const maskedText = summary.maskedText || text;
        setDocumentText(maskedText);

        // Save summary data immediately
        localStorage.setItem('legalLensSummaryData', JSON.stringify(summary));
        localStorage.setItem('legalLensDocumentText', maskedText);

        // Show the page now
        setIsLoading(false);

        // Save to Firestore history
        const editingDocumentId = localStorage.getItem('legalLensEditingDocumentId');
        if (user) {
          try {
            const docData = {
              documentName: `Document - ${new Date().toLocaleString()}`,
              documentType: type || 'Other',
              content: maskedText,
              summary: summary,
              fileType: 'text',
            };

            if (editingDocumentId) {
              await updateDocumentInHistory(editingDocumentId, docData);
              localStorage.removeItem('legalLensEditingDocumentId');
              toast({
                title: 'Document Updated',
                description: 'Your document has been updated successfully.',
              });
            } else {
              await saveDocumentToHistory(user.uid, docData);
            }
          } catch (error) {
            console.error('Failed to save to history:', error);
          }
        }

        // Now process the rest in the background
        (async () => {
          try {
            const [riskResult, timelineResult, negotiationResult, examplesResult] = await Promise.all([
              generateRiskScoreAction({ documentText: maskedText, agreementType: type }),
              generateContractTimelineAction({ documentText: maskedText, agreementType: type }),
              generateNegotiationSuggestionsAction({ documentText: maskedText }),
              generateExamplesAction({ documentText: maskedText })
            ]);

            // Update state with background results
            if (riskResult.riskScore) {
              setRiskScore(riskResult.riskScore);
              localStorage.setItem('legalLensRiskScore', JSON.stringify(riskResult.riskScore));
            }
            if (timelineResult.timeline) {
              setTimeline(timelineResult.timeline);
              localStorage.setItem('legalLensTimeline', JSON.stringify(timelineResult.timeline));
            }
            if (negotiationResult.suggestions) {
              setNegotiationSuggestions(negotiationResult.suggestions);
              localStorage.setItem('legalLensNegotiation', JSON.stringify(negotiationResult.suggestions));
            }
            if (examplesResult.examples) {
              setExamples(examplesResult.examples);
              localStorage.setItem('legalLensExamples', JSON.stringify(examplesResult.examples));
            }
          } catch (error) {
            console.error('Background analysis failed:', error);
          }
        })();
      }
    };

    if (!loading && user) {
      processDocument();
    }
  }, [user, loading, router, toast]);

  const handleReset = () => {
    // Clear all stored data when user clicks "New" or goes back
    localStorage.removeItem('legalLensDocumentText');
    localStorage.removeItem('legalLensAgreementType');
    localStorage.removeItem('legalLensSummaryData');
    localStorage.removeItem('legalLensEditingDocumentId');
    localStorage.removeItem('legalLensRiskScore');
    localStorage.removeItem('legalLensTimeline');
    localStorage.removeItem('legalLensNegotiation');
    localStorage.removeItem('legalLensExamples');
    router.push('/legal-lens');
  };

  if (loading || !user) {
    return (
      <div className="page">
        <SummarySkeleton />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="page">
        <SummarySkeleton
          title="Reading your document"
          description="Personal details are being masked before the summary is written."
        />
      </div>
    );
  }

  if (!summaryData) {
    return null;
  }

  return (
    <div className="page">
      <SummaryView
        originalText={documentText}
        summaryData={summaryData}
        onReset={handleReset}
        agreementType={agreementType}
        initialRiskScore={riskScore}
        initialTimeline={timeline}
        initialNegotiationSuggestions={negotiationSuggestions}
        initialExamples={examples}
      />
    </div>
  );
}

export default function SummaryPage() {
  return (
    <Suspense fallback={
      <div className="page">
        <SummarySkeleton />
      </div>
    }>
      <SummaryPageContent />
    </Suspense>
  );
}
