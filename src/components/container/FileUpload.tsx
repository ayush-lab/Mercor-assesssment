import { useState, useCallback, useRef } from "react";
import { Upload, FileText, X, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Candidate } from "@/types/candidate";

interface FileUploadProps {
  onDataLoaded: (candidates: Candidate[]) => void;
  onNext: () => void;
}

const FileUpload = ({ onDataLoaded, onNext }: FileUploadProps) => {
  console.log("does this work?");
  const [isDragOver, setIsDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set dragOver to false if we're leaving the drop zone entirely
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
    }
  }, []);

  const processFile = useCallback(
    async (file: File) => {
      console.log("Processing file:", file.name, file.type);
      setIsLoading(true);
      try {
        const text = await file.text();
        const data = JSON.parse(text);

        if (Array.isArray(data)) {
          setCandidates(data);
          onDataLoaded(data);
          toast({
            title: "File uploaded successfully",
            description: `Loaded ${data.length} candidates.`,
          });
        } else {
          throw new Error("JSON file must contain an array of candidates");
        }
      } catch (error) {
        console.error("Error processing file:", error);
        toast({
          title: "Error parsing file",
          description: "Please check your JSON file format.",
          variant: "destructive",
        });
        setFile(null);
        setCandidates([]);
      } finally {
        setIsLoading(false);
      }
    },
    [onDataLoaded, toast]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      console.log("Drop event triggered");
      setIsDragOver(false);

      const droppedFile = e.dataTransfer.files[0];
      console.log("Dropped file:", droppedFile?.name, droppedFile?.type);

      if (droppedFile) {
        // Check if it's a JSON file by extension as well as MIME type
        const isJsonFile =
          droppedFile.type === "application/json" ||
          droppedFile.name.endsWith(".json");

        if (isJsonFile) {
          setFile(droppedFile);
          processFile(droppedFile);
        } else {
          toast({
            title: "Invalid file type",
            description: "Please upload a valid JSON file.",
            variant: "destructive",
          });
        }
      }
    },
    [toast, processFile]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0];
      console.log("File selected:", selectedFile?.name, selectedFile?.type);

      if (selectedFile) {
        const isJsonFile =
          selectedFile.type === "application/json" ||
          selectedFile.name.endsWith(".json");

        if (isJsonFile) {
          setFile(selectedFile);
          processFile(selectedFile);
        } else {
          toast({
            title: "Invalid file type",
            description: "Please upload a valid JSON file.",
            variant: "destructive",
          });
        }
      }
    },
    [toast, processFile]
  );

  const removeFile = () => {
    setFile(null);
    setCandidates([]);
    onDataLoaded([]);
  };

  const handleChooseFile = () => {
    console.log("Choose file button clicked");
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload Candidate Data
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!file ? (
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                isDragOver
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/25 hover:border-primary/50"
              }`}
              onDragEnter={handleDragEnter}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">
                Upload Candidate File
              </h3>
              <p className="text-muted-foreground mb-4">
                Drag and drop your candidate data file here, or click to browse
                (accepts only json format)
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileSelect}
                className="hidden"
                id="file-upload"
              />
              <Button
                variant="outline"
                onClick={handleChooseFile}
                className="cursor-pointer"
              >
                Choose File
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {candidates.length} candidates loaded
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-success" />
                <Button variant="ghost" size="sm" onClick={removeFile}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {candidates.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Data Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="font-medium">Total Candidates:</span>
                  <p className="text-2xl font-bold text-primary">
                    {candidates.length}
                  </p>
                </div>
                <div>
                  <span className="font-medium">Unique Locations:</span>
                  <p className="text-2xl font-bold text-primary">
                    {new Set(candidates.map((c) => c.location)).size}
                  </p>
                </div>
                <div>
                  <span className="font-medium">Unique Skills:</span>
                  <p className="text-2xl font-bold text-primary">
                    {new Set(candidates.flatMap((c) => c.skills)).size}
                  </p>
                </div>
                <div>
                  <span className="font-medium">Avg Experience:</span>
                  <p className="text-2xl font-bold text-primary">
                    {Math.round(
                      candidates.reduce(
                        (acc, c) => acc + c.work_experiences.length,
                        0
                      ) / candidates.length
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <Button
                  onClick={onNext}
                  className="w-full"
                  disabled={isLoading}
                >
                  Continue to Configuration
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default FileUpload;
