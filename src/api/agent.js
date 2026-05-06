
async function main() {
  const url = "https://fczrz4t779.coze.site/stream_run";
  const headers = {
      "Authorization": "Bearer <YOUR_TOKEN>",
      "Content-Type": "application/json",
      "Accept": "text/event-stream"
  };
  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({"content":{"query":{"prompt":[{"type":"text","content":{"text":""}}]}},"type":"query","session_id":"-iC0Kpr6xwRq6S7GYTu29","project_id":"7629663920210460708"})
  });
  console.log("status:", res.status);
  if (!res.ok) {
    const errText = await res.text();
    console.log(errText);
    return;
  }
  if (!res.body) {
    console.log("No response body");
    return;
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() ?? "";
    for (const block of blocks) {
      const dataLines = block
        .split("\n")
        .filter(line => line.startsWith("data:"))
        .map(line => line.slice(5).trim());
      if (dataLines.length === 0) continue;
      const dataText = dataLines.join("\n");
      try {
        const parsed = JSON.parse(dataText);
        console.log(JSON.stringify(parsed, null, 2));
      } catch (e) {
        console.log(dataText);
      }
    }
  }
}

main().catch(err => {
  console.error(err);
});