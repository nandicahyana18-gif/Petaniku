Action: create_file({"file_text":"// 
  XHR-based SSE reader for the AI chat stream.\n// fetch().body.getReader() 
does not stream on Hermes — XHR onprogress does.\n\nexport interface SSEHandlers 
{\n  onDelta: (text: string) => void;\n  onDone?: (payload: 
                                                   { done?: boolean; session_id?: string }) 
 => void;\n  onError?: (message: string) => void;\n}\n\nexport function streamChat(url: 
                                                                                  string, body: unknown, handlers: SSEHandlers): 
  () => void {\n  const xhr = new XMLHttpRequest();\n  xhr.open(\"POST\", url, true);\n  xhr.setRequestHeader(\"Content-Type\",
                                                                \"application/json\");\n  xhr.timeout = 120000;\n\n  let handled = 0;\n  let buffer = \"\";\n\n  
  const consume = (chunk: string) => {\n    buffer += chunk;\n    
  const parts = buffer.split(\"\\n\\n\");\n    buffer = parts.pop() ?? \"\";\n   
                             for (const part of parts) {\n   
    const line = part.trim();\n      if (!line.startsWith(\"data: \")) continue;\n    
                                                          try {\n       
      const payload = JSON.parse(line.slice(6));\n    
        if (payload.delta) handlers.onDelta(payload.delta);\n      
        if (payload.error && handlers.onError) handlers.onError(payload.error);\n     
          if (payload.done && handlers.onDone) handlers.onDone(payload);\n      } catch {\n    
                                                                                                                                                                    
   // ignore malformed chunk\n   
       }\n    }\n  };\n\n  xhr.onprogress = () => {\n   const full = xhr.responseText;\n    
    if (full.length > handled) {\n    
    const chunk = full.slice(handled);\n    
      handled = full.length;\n     
        consume(chunk);\n    }\n  };\n  xhr.onload = () => {\n    
  const full = xhr.responseText;\n    if (full.length > handled) {\n  
    consume(full.slice(handled));\n    
      handled = full.length;\n    }\n    
    if (xhr.status >= 400 && handlers.onError) {\n    
  handlers.onError(\"Gagal mengirim pesan. Periksa koneksi internet.\");\n 
                   }\n  };\n  xhr.onerror = () => {\n    if (handlers.onError) handlers.onError(\"Koneksi bermasalah. Coba lagi.\");\n  };\n  xhr.ontimeout = () => {\n    if (handlers.onError) handlers.onError(\"Waktu tunggu habis. Coba lagi.\");\n  };\n\n  xhr.send(JSON.stringify(body));\n\n  return () => xhr.abort();\n}\n","path":"/app/frontend/src/utils/sse.ts"})
Observation: Create successful: /app/frontend/src/utils/sse.ts
