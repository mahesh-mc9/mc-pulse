# Optional Windows PowerShell helper for image-only PDFs. Requires an existing Windows OCR language.
param([Parameter(Mandatory=$true)][string]$Pdf)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null = [Windows.Data.Pdf.PdfDocument,Windows.Data.Pdf,ContentType=WindowsRuntime]
$null = [Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics,ContentType=WindowsRuntime]
$null = [Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]
$method = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
 $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation' + [char]96 + '1'
} | Select-Object -First 1
function Wait-StatementOperation($operation, [Type]$type) {
 $task = $method.MakeGenericMethod($type).Invoke($null,@($operation))
 $task.GetAwaiter().GetResult()
}
$source = (Resolve-Path -LiteralPath $Pdf).Path
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
if (!$engine) { throw 'No available Windows OCR language.' }
$file = Wait-StatementOperation ([Windows.Storage.StorageFile]::GetFileFromPathAsync($source)) ([Windows.Storage.StorageFile])
$doc = Wait-StatementOperation ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)) ([Windows.Data.Pdf.PdfDocument])
$rows = [System.Collections.Generic.List[string]]::new()
for ($i=0; $i -lt $doc.PageCount; $i++) {
 $page=$doc.GetPage($i)
 $stream=[Windows.Storage.Streams.InMemoryRandomAccessStream]::new()
 try {
  $options = [Windows.Data.Pdf.PdfPageRenderOptions]::new()
  $options.DestinationWidth = 1700
  [System.WindowsRuntimeSystemExtensions]::AsTask($page.RenderToStreamAsync($stream,$options)).GetAwaiter().GetResult() | Out-Null
  $stream.Seek(0)
  $decoder=Wait-StatementOperation ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $bitmap=Wait-StatementOperation ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
  try {
   $result=Wait-StatementOperation ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
   foreach ($line in $result.Lines) { $rows.Add($line.Text) }
  } finally { $bitmap.Dispose() }
 } finally { $stream.Dispose();$page.Dispose() }
}
$target = $source + '.' + [Guid]::NewGuid().ToString('N').Substring(0,8) + '.ocr.txt'
[System.IO.File]::WriteAllLines($target,$rows)
Write-Output $target
