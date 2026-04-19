import React from 'react';
import { X as CloseIcon, Link as LinkIcon } from 'lucide-react';
import { toast } from 'react-hot-toast';
import styles from './ShareModal.module.css';

const ShareModal = ({ isOpen, onClose, chatTitle, activeConversationId }) => {
  if (!isOpen) return null;

  const handleCopyLink = () => {
    if (!activeConversationId) return toast.error("Please start a chat first to share!");
    const shareUrl = `${window.location.origin}/?c=${activeConversationId}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
        toast.success("Link copied to clipboard!");
    });
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h2 className={styles.title}>API Integration Fixes</h2>
          <button onClick={onClose} className={styles.closeButton}><CloseIcon size={20} /></button>
        </div>
        <div className={styles.body}>
          <div className={styles.warningBox}>
            <div className={styles.infoIconWrapper}>
              <div className={styles.infoIcon}>i</div>
            </div>
            <div>
              <div className={styles.warningTitle}>This conversation may include personal information.</div>
              <div className={styles.warningText}>Take a moment to check the content before sharing the link.</div>
            </div>
          </div>
          
          <div className={styles.codeBox}>
             <div className={styles.codeText}>
               // import axios from "axios";<br/><br/>
               // // const executeOnOpenAI = async (prompt) =&gt;<br/>
               // &#123;<br/>
               // // &nbsp;&nbsp;const response = await axios.post(<br/>
               // // &nbsp;&nbsp;"https://api.openai.com/v1/chat/completions",<br/>
               // // &nbsp;&nbsp;&#123;<br/>
               // // &nbsp;&nbsp;&nbsp;&nbsp;model: "gpt-4o-mini",<br/>
               // // &nbsp;&nbsp;&nbsp;&nbsp;messages: [&#123; role: "user", content: prompt &#125;]<br/>
             </div>
             <div className={styles.watermark}>Multi-Model AI</div>
          </div>

          <div className={styles.actionRow}>
            <div className={styles.actionItem}>
              <button onClick={handleCopyLink} className={styles.actionButton}>
                <LinkIcon size={20} />
              </button>
              <span className={styles.actionLabel}>Copy link</span>
            </div>
            
            <div className={styles.actionItem}>
              <button className={styles.actionButton}>
                𝕏
              </button>
              <span className={styles.actionLabel}>X</span>
            </div>

            <div className={styles.actionItem}>
              <button className={`${styles.actionButton} ${styles.actionButtonSmall}`}>
                in
              </button>
              <span className={styles.actionLabel}>LinkedIn</span>
            </div>
            
            <div className={styles.actionItem}>
              <button className={styles.actionButton}>
                Re
              </button>
              <span className={styles.actionLabel}>Reddit</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
