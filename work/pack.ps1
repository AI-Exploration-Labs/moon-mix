Add-Type -AssemblyName System.Drawing
$root = 'C:\Users\sue_1\.codex\generated_images\01a28368-31df-7561-946d-35d6de0d6e95'
$dest = (Resolve-Path outputs\MoonMix\assets).Path
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$opts = [System.Drawing.Imaging.EncoderParameters]::new(1)
$opts.Param[0] = [System.Drawing.Imaging.EncoderParameter]::new([System.Drawing.Imaging.Encoder]::Quality, [long]94)
foreach ($pair in @(@('exec-811*','shop'),@('exec-9ed*','sky'),@('exec-169*','title'))){
 $path = (Get-ChildItem -Path $root -Filter $pair[0]).FullName
 $img = [System.Drawing.Image]::FromFile($path)
 Write-Output "$($pair[1]) $($img.Width) x $($img.Height) $($img.PixelFormat)"
 if ($pair[1] -eq 'title') {
  $thumb = [System.Drawing.Bitmap]::new(980,[int](980*$img.Height/$img.Width))
  $g = [System.Drawing.Graphics]::FromImage($thumb)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($img,0,0,$thumb.Width,$thumb.Height)
  $g.Dispose()
  $thumb.Save("$dest\title.png",[System.Drawing.Imaging.ImageFormat]::Png)
  $thumb.Dispose()
 } else { $img.Save("$dest\$($pair[1]).jpg",$codec,$opts) }
 $img.Dispose()
}
Get-ChildItem $dest | Select-Object Name,Length
