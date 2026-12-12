/* Hand a file the page has made to the browser, which saves it with
   the person's downloads or asks where to. Nothing is sent anywhere:
   the file is made on this device and goes only where the person puts
   it. */
export function saveFile(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
