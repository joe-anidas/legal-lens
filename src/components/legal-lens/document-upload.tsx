
'use client';

import { useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { FileUp, Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { processDocumentAction } from '@/lib/actions';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { DocumentHistory } from '@/lib/firestore-actions';


type DocumentUploadProps = {
  onSummarize: (text: string, agreementType?: string) => void;
  isLoading?: boolean;
  initialDocument?: DocumentHistory | null;
  onClearEdit?: () => void;
};

const agreementTypes = [
  'Rental Agreement',
  'Loan Agreement',
  'Terms of Service',
  'Employment Contract',
  'Other',
];

const acceptedTypes = ['application/pdf', 'image/tiff', 'image/jpeg', 'image/png', 'image/bmp', 'image/gif'];


const DocumentUpload = ({ onSummarize, isLoading = false, initialDocument, onClearEdit }: DocumentUploadProps) => {
  const [text, setText] = useState('');
  const [agreementType, setAgreementType] = useState<string | undefined>();
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const isBusy = isLoading || isProcessingFile;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Load initial document when editing
  useEffect(() => {
    if (initialDocument) {
      setText(initialDocument.content);
      setAgreementType(initialDocument.documentType);
    }
  }, [initialDocument]);

  const handleClearEdit = () => {
    setText('');
    setAgreementType(undefined);
    if (onClearEdit) {
      onClearEdit();
    }
  };
  
  const processFile = (file: File) => {
    if (!acceptedTypes.includes(file.type)) {
      toast({
        variant: 'destructive',
        title: 'Unsupported file',
        description: 'Choose a PDF, JPG, PNG, TIFF, BMP or GIF file.',
      });
      return;
    }

    setIsProcessingFile(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const dataUri = e.target?.result as string;
        const result = await processDocumentAction({ fileDataUri: dataUri });
        
        setIsProcessingFile(false);
        if (result.error) {
           toast({
            variant: 'destructive',
            title: 'Document Processing Error',
            description: result.error,
          });
        } else if (result.documentText) {
          onSummarize(result.documentText, agreementType);
        }

      } catch (error) {
        setIsProcessingFile(false);
        console.error('Error processing document:', error);
        toast({
          variant: 'destructive',
          title: 'File Error',
          description: 'Could not read or process the uploaded file.',
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) processFile(file);
    event.target.value = '';
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file && !isBusy) processFile(file);
  };
  
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSummarize(text, agreementType);
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
      <form onSubmit={handleSubmit} className="min-w-0 space-y-6">
        {initialDocument && (
          <div className="flex items-center justify-between gap-4 rounded-lg bg-secondary px-4 py-3 text-secondary-foreground">
            <p className="min-w-0 truncate">
              Editing <span className="font-semibold">{initialDocument.documentName}</span>
            </p>
            <Button type="button" variant="ghost" size="sm" onClick={handleClearEdit}>
              <X />
              Stop editing
            </Button>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="agreement-type">Document type (optional)</Label>
          <Select value={agreementType ?? ''} onValueChange={setAgreementType} disabled={isBusy}>
            <SelectTrigger id="agreement-type" className="sm:w-72">
              <SelectValue placeholder="Choose a type" />
            </SelectTrigger>
            <SelectContent>
              {agreementTypes.map(type => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept={acceptedTypes.join(',')}
          disabled={isBusy}
        />
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            'flex flex-col items-center rounded-2xl border-2 border-dashed border-input px-6 py-10 text-center transition-colors',
            isDragging && 'border-primary bg-muted'
          )}
        >
          <Button type="button" size="lg" onClick={handleUploadClick} disabled={isBusy}>
            {isProcessingFile ? <Loader2 className="animate-spin" /> : <FileUp />}
            {isProcessingFile ? 'Reading your file' : 'Upload a file'}
          </Button>
          <p className="mt-3 text-muted-foreground">
            or drop it here. PDF, JPG, PNG, TIFF, BMP or GIF.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="document-text">Or paste the text</Label>
          <Textarea
            id="document-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-60 resize-y p-4 leading-relaxed"
            disabled={isBusy}
          />
        </div>

        <Button type="submit" size="lg" variant={text.trim() ? 'default' : 'outline'} disabled={isBusy || !text.trim()}>
          {isLoading && <Loader2 className="animate-spin" />}
          {initialDocument ? 'Update summary' : 'Explain this text'}
        </Button>
      </form>

      <aside className="space-y-8 lg:border-l lg:pl-8">
        <div>
          <h2 className="font-semibold">Your details stay private</h2>
          <p className="mt-1 text-muted-foreground">
            Names, phone numbers, emails and ID or card numbers are masked before the document is analysed or saved.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">Languages we can read</h2>
          <p className="mt-1 text-muted-foreground">
            English, हिन्दी, தமிழ், తెలుగు, ಕನ್ನಡ and മലയാളം. The language is detected for you.
          </p>
        </div>
      </aside>
    </div>
  );
};

export default DocumentUpload;
