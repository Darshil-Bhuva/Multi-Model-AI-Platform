import React from 'react';
import { X as CloseIcon, Link as LinkIcon } from 'lucide-react';

const ShareModal = ({ isOpen, onClose, chatTitle, activeConversationId }) => {
  if (!isOpen) return null;

  const handleCopyLink = () => {
    if (!activeConversationId) return alert("Please start a chat first to share!");
    const shareUrl = `${window.location.origin}/?c=${activeConversationId}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
        alert("Link copied to clipboard!");
    });
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 1000, position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="modal-content" style={{ backgroundColor: '#212121', borderRadius: '16px', width: '100%', maxWidth: '500px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #333' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, color: '#ececf1', margin: 0 }}>API Integration Fixes</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#ececf1', cursor: 'pointer' }}><CloseIcon size={20} /></button>
        </div>
        <div style={{ padding: '20px 24px' }}>
          <div style={{ backgroundColor: '#2f2f2f', padding: '12px 16px', borderRadius: '8px', display: 'flex', gap: '12px', marginBottom: '24px' }}>
            <div style={{ marginTop: '2px' }}><div style={{ width: '16px', height: '16px', border: '1.5px solid #ececf1', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: '#ececf1' }}>i</div></div>
            <div>
              <div style={{ color: '#ececf1', fontSize: '14px', fontWeight: 600, marginBottom: '2px' }}>This conversation may include personal information.</div>
              <div style={{ color: '#b4b4b4', fontSize: '13px' }}>Take a moment to check the content before sharing the link.</div>
            </div>
          </div>
          
          <div style={{ backgroundColor: '#2f2f2f', borderRadius: '12px', padding: '20px', height: '200px', position: 'relative', overflow: 'hidden', marginBottom: '24px' }}>
             <div style={{ color: '#b4b4b4', fontSize: '13px', fontFamily: 'monospace', lineHeight: 1.6 }}>
               // const axios = require("axios");<br/><br/>
               // // const executeOnOpenAI = async (prompt) =&gt;<br/>
               // &#123;<br/>
               // // &nbsp;&nbsp;const response = await axios.post(<br/>
               // // &nbsp;&nbsp;"https://api.openai.com/v1/chat/completions",<br/>
               // // &nbsp;&nbsp;&#123;<br/>
               // // &nbsp;&nbsp;&nbsp;&nbsp;model: "gpt-4o-mini",<br/>
               // // &nbsp;&nbsp;&nbsp;&nbsp;messages: [&#123; role: "user", content: prompt &#125;]<br/>
             </div>
             <div style={{ position: 'absolute', bottom: '16px', right: '16px', fontWeight: 700, fontSize: '20px', color: '#fff' }}>Multi-Model AI</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '32px', marginTop: '16px', paddingBottom: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <button 
                onClick={handleCopyLink}
                style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#000' }}>
                <LinkIcon size={20} />
              </button>
              <span style={{ color: '#ececf1', fontSize: '12px' }}>Copy link</span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <button style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#000', fontSize: '20px', fontWeight: 700 }}>
                𝕏
              </button>
              <span style={{ color: '#ececf1', fontSize: '12px' }}>X</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <button style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#000', fontWeight: 'bold', fontSize: '18px' }}>
                in
              </button>
              <span style={{ color: '#ececf1', fontSize: '12px' }}>LinkedIn</span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <button style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#000', fontWeight: 'bold' }}>
                Re
              </button>
              <span style={{ color: '#ececf1', fontSize: '12px' }}>Reddit</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
