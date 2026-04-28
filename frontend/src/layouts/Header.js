import React from 'react';
import { User as UserIcon } from "lucide-react";
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../hooks/useSubscription';
import ThemeToggle from '../components/common/ThemeToggle';
import ProfileMenu from '../features/profile/ProfileMenu';
import ChatActionsMenu from '../features/chat/ChatActionsMenu';
import api from '../services/api';

const Header = ({
  conversations,
  activeConversationId,
  handlePinChat,
  handleDropdownDelete,
  handleLogout,
  setIsSubscriptionModalOpen,
  isChatMenuOpen,
  setIsChatMenuOpen,
  isMenuOpen,
  setIsMenuOpen,
}) => {
  const { user, isSubscribed } = useAuth();
  const sub = useSubscription(isMenuOpen);

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm("Are you sure you want to delete your account? This will immediately cancel your subscription and you will lose all access to your chats. This action cannot be undone.");
    if (!confirmed) return;

    try {
      await api.delete('/auth/delete-account');
      localStorage.removeItem('token');
      window.location.href = '/login';
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to delete account.');
    }
  };

  const activeChat = conversations.find((c) => c.id === activeConversationId);

  return (
    <header className="main-header">
      <div
        className="header-actions"
        style={{ display: "flex", alignItems: "center", gap: "16px", marginLeft: "auto" }}
      >
        <ThemeToggle />

        <ChatActionsMenu 
          isChatMenuOpen={isChatMenuOpen}
          setIsChatMenuOpen={setIsChatMenuOpen}
          handlePinChat={handlePinChat}
          handleDropdownDelete={handleDropdownDelete}
          isPinned={activeChat?.isPinned}
        />

        <div style={{ position: "relative" }}>
          <div
            className="profile-photo"
            onClick={(e) => { e.stopPropagation(); setIsMenuOpen(!isMenuOpen); }}
            style={{
              width: "32px", height: "32px", borderRadius: "50%",
              background: "linear-gradient(135deg, #bb86fc, #9c4dcc)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 600, fontSize: "14px",
              cursor: "pointer", marginLeft: "8px", zIndex: 10,
            }}
          >
            {user?.name ? user.name.charAt(0).toUpperCase() : <UserIcon size={18} />}
          </div>

          <ProfileMenu 
            user={user}
            isMenuOpen={isMenuOpen}
            setIsMenuOpen={setIsMenuOpen}
            subDetails={sub.subDetails}
            isSubscribed={isSubscribed}
            planLabel={sub.planLabel}
            isCancelPending={sub.isCancelPending}
            isSubscribedEffective={sub.isSubscribedEffective}
            isPastDue={sub.isPastDue}
            actionLoading={sub.actionLoading}
            handleCancelSubscription={sub.handleCancelSubscription}
            handleResumeSubscription={sub.handleResumeSubscription}
            handleBillingPortal={sub.handleBillingPortal}
            handleSubscribeClick={() => setIsSubscriptionModalOpen(true)}
            handleLogout={handleLogout}
            handleDeleteAccount={handleDeleteAccount}
          />
        </div>
      </div>
    </header>
  );
};

export default Header;

