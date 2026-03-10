export type PdfzusCommand = "doctor" | "merge" | "compress" | "split" | "organize" | "jpg-to-pdf";
export type GlobalOptions = {
    baseUrl: string;
};
export type ParsedArguments = {
    command: PdfzusCommand;
    args: string[];
    options: Record<string, string>;
    globals: GlobalOptions;
};
export declare const DEFAULT_BASE_URL: string;
export declare const HELP_TEXT: string;
export declare const COMMAND_EXAMPLES: Record<PdfzusCommand, string>;
export declare const MIME_TYPES: Record<string, string>;
