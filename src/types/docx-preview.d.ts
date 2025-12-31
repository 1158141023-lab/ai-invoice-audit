declare module 'docx-preview' {
  export function renderAsync(
    data: Blob | any, 
    element: HTMLElement, 
    styleContainer?: HTMLElement, 
    options?: {
      className?: string;
      inWrapper?: boolean;
      ignoreWidth?: boolean;
      ignoreHeight?: boolean;
      breakPages?: boolean;
      debug?: boolean;
      experimental?: boolean;
      useBase64URL?: boolean;
      useMathMLPolyfill?: boolean;
    }
  ): Promise<any>;
}
