/* =====================================================================
       NOVA / KITTO AI FLOATING ASSISTANT DRAWER
       ===================================================================== */
    let novaMessages = [];
    let novaBusy = false;
    function novaMarkdown(text) {
      const lines = String(text || '').replace(/\r/g, '').split('\n');
      const inline = function(value) {
        let s = escapeHtml(value);
        s = s.replace(/\x60([^\x60]+)\x60/g, '<code class="nova-inline-code">$1</code>');
        s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
        s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
        s = s.replace(/(^|[\s(])(https?:\/\/[^\s<]+)/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>');
        return s;
      };
      const isTableRow = line => /^\s*\|.*\|\s*$/.test(line);
      const isTableDivider = line => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
      const cells = row => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
      const out = [];
      for (let i = 0; i < lines.length;) {
        const line = lines[i];
        if (/^\s*\x60\x60\x60/.test(line)) {
          const lang = line.trim().slice(3).trim();
          i++;
          const code = [];
          while (i < lines.length && !/^\s*\x60\x60\x60\s*$/.test(lines[i])) code.push(lines[i++]);
          if (i < lines.length) i++;
          out.push('<pre class="nova-code-block"><div class="nova-code-language">' + escapeHtml(lang || 'code') + '</div><code>' + escapeHtml(code.join('\n')) + '</code></pre>');
          continue;
        }
        if (isTableRow(line) && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
          const headers = cells(line); i += 2; let rows = '';
          while (i < lines.length && isTableRow(lines[i])) {
            const values = cells(lines[i]);
            rows += '<tr>' + headers.map((_, n) => '<td>' + inline(values[n] || '') + '</td>').join('') + '</tr>';
            i++;
          }
          out.push('<div class="nova-table-wrap"><table class="nova-table"><thead><tr>' + headers.map(c => '<th>' + inline(c) + '</th>').join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>');
          continue;
        }
        const x = line.trim();
        if (!x) { out.push('<div class="nova-md-gap"></div>'); i++; continue; }
        const h = x.match(/^(#{1,4})\s+(.+)$/);
        if (h) { out.push('<h' + h[1].length + ' class="nova-md-heading">' + inline(h[2]) + '</h' + h[1].length + '>'); i++; continue; }
        if (/^[-*+]\s+/.test(x)) {
          const depth = (line.match(/^\s*/) || [''])[0].length;
          out.push('<div class="nova-list-item" style="margin-left:' + (Math.min(depth, 8) * 12) + 'px">• ' + inline(x.replace(/^[-*+]\s+/, '')) + '</div>'); i++; continue;
        }
        if (/^\d+[.)]\s+/.test(x)) { out.push('<div class="nova-list-item">' + inline(x) + '</div>'); i++; continue; }
        if (x.startsWith('>')) { out.push('<blockquote class="nova-quote">' + inline(x.replace(/^>\s?/, '')) + '</blockquote>'); i++; continue; }
        if (/^([-*_])\1{2,}$/.test(x)) { out.push('<hr class="nova-md-rule">'); i++; continue; }
        if (/^\$\$.*\$\$$/.test(x)) { out.push('<div class="nova-formula">' + inline(x.slice(2, -2)) + '</div>'); i++; continue; }
        out.push('<p class="nova-md-paragraph">' + inline(x) + '</p>');
        i++;
      }
      return out.join('');
    }
    let novaConversations = [];
    let novaHistoryUserId = null;
    let novaConversationsLoaded = false;
    let novaActiveConversationId = null;

    async function getNovaUserId() {
      if (!sb) return null;
      const auth = await sb.auth.getUser();
      if (auth.error) throw auth.error;
      return auth.data && auth.data.user ? auth.data.user.id : null;
    }

    function renderNovaConversationList() {
      const list = document.getElementById("novaConversationList");
      if (!list) return;
      if (!novaConversations.length) {
        list.innerHTML = '<div class="card-sub" style="padding:18px 10px;text-align:center;">No saved conversations yet. Start a new chat.</div>';
        return;
      }
      list.innerHTML = novaConversations.map(function(c) {
        const date = c.updated_at ? new Date(c.updated_at).toLocaleDateString() : "";
        return '<div style="display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--border-color,rgba(127,127,127,.18));">' +
          '<button type="button" onclick="openNovaConversation(\'' + c.id + '\')" style="flex:1;min-width:0;text-align:left;border:0;background:transparent;color:var(--text-primary);padding:6px;cursor:pointer;">' +
          '<strong style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escapeHtml(c.title) + '</strong>' +
          '<span class="card-sub" style="font-size:11px;">' + escapeHtml(date) + '</span></button>' +
          '<button type="button" onclick="deleteNovaConversation(\'' + c.id + '\')" aria-label="Delete conversation" style="border:1px solid var(--border-color,rgba(127,127,127,.2));border-radius:9px;background:transparent;color:var(--text-secondary);padding:7px 9px;">Delete</button></div>';
      }).join("");
    }

    async function loadNovaConversations(force) {
      const uid = await getNovaUserId();
      if (!uid) return false;
      if (novaHistoryUserId !== uid) {
        novaConversations = [];
        novaMessages = [];
        novaActiveConversationId = null;
        novaConversationsLoaded = false;
        novaHistoryUserId = uid;
      }
      if (novaConversationsLoaded && !force) return true;
      const result = await sb.from("nova_conversations")
        .select("id,title,created_at,updated_at,last_message_at")
        .eq("user_id", uid)
        .order("updated_at", { ascending: false })
        .limit(20);
      if (result.error) {
        console.error("NOVA conversation list failed:", result.error);
        return false;
      }
      if (novaHistoryUserId !== uid || (currentUser && currentUser.id !== uid)) return false;
      novaConversations = result.data || [];
      novaConversationsLoaded = true;
      renderNovaConversationList();
      return true;
    }

    function showNovaChatView(show) {
      const listView = document.getElementById("novaHistoryView");
      const chatView = document.getElementById("novaChatView");
      if (listView) listView.hidden = !!show;
      if (chatView) chatView.hidden = !show;
    }

    async function openNovaConversation(conversationId) {
      if (!await loadNovaConversations()) {
        showToast("NOVA history could not be loaded. Please try again.");
        return;
      }
      const uid = novaHistoryUserId;
      const selected = novaConversations.find(function(c) { return c.id === conversationId; });
      if (!selected) return;
      const result = await sb.from("nova_messages")
        .select("id,role,content,created_at,sequence")
        .eq("conversation_id", conversationId)
        .order("sequence", { ascending: true })
        .limit(100);
      if (result.error) {
        console.error("NOVA messages load failed:", result.error);
        showToast("This conversation could not be opened.");
        return;
      }
      if (novaHistoryUserId !== uid || (currentUser && currentUser.id !== uid)) return;
      novaActiveConversationId = conversationId;
      novaMessages = (result.data || []).map(function(m) { return { role: m.role, content: m.content }; });
      const title = document.getElementById("novaActiveTitle");
      if (title) title.textContent = selected.title;
      showNovaChatView(true);
      renderNovaMessages();
    }

    function startNovaNewChat() {
      novaActiveConversationId = null;
      novaMessages = [];
      const title = document.getElementById("novaActiveTitle");
      if (title) title.textContent = "New conversation";
      showNovaChatView(true);
      renderNovaMessages();
      document.getElementById("novaInput")?.focus();
    }

    async function deleteNovaConversation(conversationId) {
      const selected = novaConversations.find(function(c) { return c.id === conversationId; });
      if (!selected || !(await window.nexoraConfirm('Delete "' + selected.title + '" and its messages? This cannot be undone.', "Delete conversation?"))) return;
      const uid = novaHistoryUserId;
      const result = await sb.from("nova_conversations").delete().eq("id", conversationId).eq("user_id", uid);
      if (result.error) {
        console.error("NOVA conversation delete failed:", result.error);
        showToast("Conversation could not be deleted.");
        return;
      }
      if (novaActiveConversationId === conversationId) {
        novaActiveConversationId = null;
        novaMessages = [];
        showNovaChatView(false);
      }
      await loadNovaConversations(true);
      showToast("Conversation deleted.");
    }

    async function createNovaConversation(firstMessage, uid) {
      if (novaConversations.length >= 20) {
        throw new Error("You have reached the 20-chat limit. Delete an older conversation to start a new one.");
      }
      const title = firstMessage.replace(/\s+/g, " ").trim().slice(0, 60) || "New conversation";
      const result = await sb.from("nova_conversations")
        .insert({ user_id: uid, title: title })
        .select("id,title,created_at,updated_at,last_message_at")
        .single();
      if (result.error) throw result.error;
      novaActiveConversationId = result.data.id;
      novaConversations.unshift(result.data);
      const activeTitle = document.getElementById("novaActiveTitle");
      if (activeTitle) activeTitle.textContent = result.data.title;
      return result.data.id;
    }

    async function appendNovaMessage(uid, conversationId, role, content) {
      if (!content || content.length > 12000) throw new Error("This message is too long to save. Please shorten it and try again.");
      const result = await sb.from("nova_messages").insert({
        conversation_id: conversationId,
        user_id: uid,
        role: role,
        content: content
      });
      if (result.error) throw result.error;
    }

    function renderNovaMessages() {
      const box = document.getElementById("novaMessages");
      if (!box) return;
      if (!novaMessages.length) {
        box.innerHTML = '<div class="card-sub" style="text-align:center;padding:22px 8px;">Namaste! Main NOVA hoon. Apna study ya learning question poochho.</div>';
      } else {
        box.innerHTML = novaMessages.map(function(m, index) {
          return '<div style="display:flex;flex-direction:column;align-items:' + (m.role === "user" ? "flex-end" : "flex-start") + ';margin:8px 0;">' +
            '<div style="max-width:88%;padding:10px 12px;border-radius:14px;background:' + (m.role === "user" ? "var(--accent-primary)" : "var(--card-bg, rgba(127,127,127,.14))") + ';color:' + (m.role === "user" ? "#fff" : "var(--text-primary)") + ';white-space:pre-wrap;overflow-wrap:anywhere;">' +
            (m.role === "assistant" ? novaMarkdown(m.content) : escapeHtml(m.content)) + '</div>' +
            (m.role === "assistant" && m.content !== "NOVA is thinking…" ? '<button type="button" onclick="copyNovaMessage(' + index + ')" style="margin:6px 0 0 4px;padding:6px 11px;border:1px solid var(--border-color,rgba(255,255,255,.18));border-radius:9px;background:transparent;color:var(--text-secondary,var(--text-primary));font-size:12px;cursor:pointer;">Copy</button>' : '') +
            '</div>';
        }).join("");
      }
      box.scrollTop = box.scrollHeight;
    }

    async function copyNovaMessage(index) {
      const content = novaMessages[index]?.content;
      if (!content) return;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(content);
        } else {
          const temp = document.createElement("textarea");
          temp.value = content;
          temp.setAttribute("readonly", "");
          temp.style.position = "fixed";
          temp.style.opacity = "0";
          document.body.appendChild(temp);
          temp.select();
          const copied = document.execCommand("copy");
          temp.remove();
          if (!copied) throw new Error("Copy unavailable");
        }
        showToast("NOVA answer copied.");
      } catch (error) {
        showToast("Copy failed. Please try selecting the answer text.");
      }
    }

    async function novaSendMessage() {
      const input = document.getElementById("novaInput");
      const send = document.getElementById("novaSend");
      if (!input || novaBusy) return;
      const message = input.value.trim();
      if (!message) return;
      if (message.length > 12000) { showToast("Please keep each message under 12,000 characters."); return; }
      if (!sb) { showToast("NOVA connection is unavailable. Please refresh."); return; }

      let session;
      try {
        const result = await sb.auth.getSession();
        session = result.data?.session;
      } catch (e) {}
      if (!session?.access_token) { showToast("Please sign in again to use NOVA."); return; }

      novaBusy = true;
      if (send) { send.disabled = true; send.textContent = "…"; }
      input.value = "";

      try {
        if (novaHistoryUserId !== session.user.id || !novaConversationsLoaded) {
          const ready = await loadNovaConversations(true);
          if (!ready) throw new Error("NOVA history could not be loaded. Please try again.");
        }
        if (novaActiveConversationId && novaMessages.length >= 99) {
          throw new Error("This chat has reached its 100-message limit. Start a new conversation.");
        }
        if (!novaActiveConversationId) {
          if (novaConversations.length >= 20) {
            throw new Error("You have reached the 20-chat limit. Delete an older conversation to start a new one.");
          }
          await createNovaConversation(message, session.user.id);
        }
        const conversationId = novaActiveConversationId;
        await appendNovaMessage(session.user.id, conversationId, "user", message);
        novaMessages.push({ role: "user", content: message });
        showNovaChatView(true);
        renderNovaMessages();
        const thinking = { role: "assistant", content: "NOVA is thinking…" };
        novaMessages.push(thinking);
        renderNovaMessages();

        const response = await fetch(SUPABASE_URL + "/functions/v1/nexora-ai", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": SUPABASE_KEY,
            "Authorization": "Bearer " + session.access_token
          },
          body: JSON.stringify({
            messages: novaMessages.filter(function(m) { return m.content !== "NOVA is thinking…"; }).slice(-12),
            context: { exam: state.profile.goal || "not specified", subject: "general study" }
          })
        });
        const data = await response.json().catch(function() { return {}; });
        novaMessages.pop();
        if (!response.ok) {
          const d = data.diagnostic;
          const detail = d ? ("Provider HTTP " + d.provider_status + "; code: " + d.provider_code + "; type: " + d.provider_type + "; message: " + d.provider_message) : (data.error || ("NOVA request failed (" + response.status + ")."));
          throw new Error(detail);
        }
        const answer = String(data.answer || "I couldn't form a reply. Please try again.");
        if (answer.length > 12000) throw new Error("NOVA's reply was too long to save. Please ask for a shorter answer.");
        const latest = await sb.auth.getUser();
        if (latest.error || !latest.data.user || latest.data.user.id !== session.user.id || novaHistoryUserId !== session.user.id) {
          throw new Error("Your account changed during the request. Please reopen NOVA.");
        }
        await appendNovaMessage(session.user.id, conversationId, "assistant", answer);
        novaMessages.push({ role: "assistant", content: answer });
        await loadNovaConversations(true);
      } catch (error) {
        if (novaMessages[novaMessages.length - 1]?.content === "NOVA is thinking…") novaMessages.pop();
        novaMessages.push({ role: "assistant", content: error.message || "NOVA couldn't connect. Please try again." });
      } finally {
        novaBusy = false;
        if (send) { send.disabled = false; send.textContent = "Send"; }
        renderNovaMessages();
        input?.focus();
      }
    }

    function openNovaAssistant() {
      if (!currentUser) {
        showToast("NOVA AI is available after you sign in.");
        openAuthDialog("signin");
        return;
      }
      const todayMins = state.study.history.filter(s => s.date === todayStr()).reduce((a, b) => a + (b.minutes || 0), 0);
      openModal(
        '<section class="nova-panel">' +
          '<header class="nova-header"><div class="nova-mark">✦</div><div class="nova-heading"><div class="nova-title">NOVA <span>AI</span></div><div class="nova-subtitle">Your study companion · Ready to help</div></div>' +
          '<button class="icon-btn nova-close" onclick="closeModal()" aria-label="Close NOVA">✕</button></header>' +
          '<div class="nova-context"><span class="nova-live-dot"></span><span>Today: <strong>' + todayMins + ' study minutes</strong></span><span class="nova-context-sep">•</span><span>' + escapeHtml(state.profile.goal || "Your goals") + '</span></div>' +
          '<div id="novaHistoryView" style="padding:12px 0;">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;"><strong>Conversations</strong><button type="button" class="btn btn-primary" onclick="startNovaNewChat()">+ New chat</button></div>' +
            '<div id="novaConversationList"></div>' +
          '</div>' +
          '<div id="novaChatView" hidden>' +
            '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;"><button type="button" class="btn btn-secondary" onclick="showNovaChatView(false);loadNovaConversations(true);">← Chats</button><strong id="novaActiveTitle" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">New conversation</strong></div>' +
            '<div class="nova-chat" id="novaMessages"></div>' +
            '<div class="nova-composer"><textarea id="novaInput" rows="2" placeholder="Ask NOVA anything about your studies…" onkeydown="if(event.key===\'Enter\'&&!event.shiftKey){event.preventDefault();novaSendMessage();}"></textarea>' +
            '<button class="btn btn-primary nova-send" id="novaSend" onclick="novaSendMessage()" aria-label="Send message">↑</button></div>' +
          '</div>' +
          '<p class="nova-disclaimer">AI-generated responses · Verify important exam facts. Up to 20 chats and 100 messages per chat.</p>' +
        '</section>'
      );
      document.getElementById("appModalContent")?.classList.add("nova-modal-content");
      showNovaChatView(false);
      loadNovaConversations(true).then(function(ready) {
        if (!ready) showToast("NOVA conversations could not be loaded.");
      });
    }
