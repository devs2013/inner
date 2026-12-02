const state = {
  appearanceDraft: null,
  connectionStatus: "not-live",
  user: null,
  csrfToken: "",
  settings: { serverEnabled: true, roomName: "Connectifi" },
  uploadConfig: { directCloudinary: false, maxBytes: 250 * 1024 * 1024, maxLabel: "250 MB" },
  rtcStatus: { turnConfigured: false, turnCredentialConfigured: false, relayOnly: false },
  rooms: [],
  selectedRoomId: "main",
  messages: [],
  secretMessages: [],
  secretDms: [],
  pendingSends: [],
  replyToMessage: null,
  dms: [],
  pendingDms: [],
  replyToDm: null,
  dmGroups: [],
  people: [],
  friendCandidates: [],
  friendSearch: "",
  friendGradeFilter: "",
  friendAlphaFilter: "",
  friendSearchTimer: 0,
  friendCandidatesLoaded: false,
  friendCandidatesLoading: false,
  editingFeatureScheduleId: "",
  selectedDmUser: "",
  adminDmFilter: "all",
  accountSearch: "",
  accountGradeFilter: "",
  accountSort: "alphabetical",
  accountShowAll: false,
  accountListCollapsed: false,
  selectedAccountDetails: "",
  accountDetailFiles: { username: "", files: [], loading: false, error: "" },
  moderatorAccounts: [],
  moderatorAttendance: { roomId: "", date: "", members: [], updatedAt: "", updatedBy: "", loading: false, loadedKey: "" },
  logSearch: "",
  logDate: "",
  files: [],
  stickers: [],
  stickerSearch: { message: "", dm: "" },
  selectedGameUrl: "",
  innerDocs: [],
  selectedInnerDocId: "",
  docsListCollapsed: false,
  accountRequests: [],
  uploadQueue: [],
  vpn: {},
  locations: [],
  users: [],
  backups: [],
  profiles: {},
  friends: { friends: [], incoming: [], outgoing: [] },
  invites: [],
  reports: [],
  readReceipts: {},
  moderationLogs: [],
  logs: [],
  liveIpTracking: [],
  dev: null,
  presence: [],
  voiceRooms: [],
  voiceRoomId: "lobby",
  voiceStream: null,
  voicePeers: [],
  voiceConnections: new Map(),
  voicePendingCandidates: new Map(),
  voiceMuted: false,
  voiceDeafened: false,
  voiceVideoEnabled: false,
  voiceCameraOff: true,
  incomingCall: null,
  ringtoneContext: null,
  ringtoneTimer: null,
  bots: [],
  plugins: [],
  automod: {},
  announcements: [],
  emailStatus: null,
  store: { items: [], orders: [] },
  aiRequests: [],
  aiConfigured: false,
  aiSecurityFlags: [],
  aiSecurityFlagsLoaded: false,
  aiSecurityFlagsLoading: false,
  adminStateLoaded: false,
  adminStateHydrating: false,
  ws: null,
  reconnectTimer: null,
  wsPingTimer: null,
  wsStatusTimer: null,
  wsRefreshTimer: null,
  httpRealtimeTimer: null,
  httpRealtimeActive: false,
  httpRealtimeClientId: "",
  httpRealtimeSince: 0,
  httpRealtimePolling: false,
  httpRealtimeStarting: false,
  sessionKeepAliveTimer: null,
  wsOutbox: [],
  wsEverConnected: false,
  lastLiveAt: 0,
  wsConnectingSince: 0,
  wsLastCloseCode: 0,
  wsLastCloseReason: "",
  wsLastErrorAt: 0,
  reconnectDelay: 1600,
  lastReportAlertCount: 0,
  passwordResetToken: "",
  restoredScrollKeys: new Set(),
  clientId: "",
  peers: new Map(),
  peerLocations: new Map(),
  peerConnections: new Map(),
  pendingCandidates: new Map(),
  localStream: null,
  screenRoomId: "",
  remoteScreenRoomId: "",
  remoteScreenStream: null,
  screenShareWarningShown: false,
  screenConnectionState: "",
  screenOfferTimer: null,
  screenWatchTimer: null,
  screenJoinSentAt: new Map(),
  rtcIssueNotifiedAt: 0,
  rtcLastIceError: null,
  remoteFrom: "",
  activeView: "dashboard",
  loggedIn: false,
  installPrompt: null,
  notificationsEnabled: false,
  inviteAutoJoined: false,
};

window.state = state;

let rtcConfig = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:global.stun.twilio.com:3478" },
  ],
  iceCandidatePoolSize: 4,
};

const viewRoutes = {
  dashboard: "/",
  messages: "/messages",
  dms: "/dms",
  secret: "/secret",
  friends: "/friends",
  profile: "/profile",
  store: "/store",
  files: "/files",
  notes: "/notes",
  academics: "/academics",
  feedback: "/feedback",
  featureReleases: "/feature-releases",
  forums: "/forums",
  browser: "/browser",
  chess: "/chess",
  voice: "/voice",
  screen: "/screen",
  ptm: "/ptm",
  moderator: "/moderation",
  domain: "/domain",
  admin: "/admin",
  hmd: "/hmd",
};

const els = {};
const inputDrafts = new WeakMap();
let inputDraftRestoreTimer = 0;
let featureReleaseTimer = 0;

document.addEventListener("DOMContentLoaded", () => {
  state.notificationsEnabled = getStoredFlag("innerNotifications");
  restoreUiState();
  cacheElements();
  bindEvents();
  bindInputDraftProtection();
  refreshSignupStatus().catch(() => {});
  if (handleSignupEmailLink() || handlePasswordResetTokenFromUrl()) return;
  loadState().catch((error) => {
    const signedOut = error.status === 401;
    showLogin(signedOut ? "" : error.message, { automaticPasskey: signedOut });
  });
});

function cacheElements() {
  [
    "loginView",
    "appView",
    "sidebarToggleButton",
    "sidebarBackdrop",
    "loginForm",
    "loginUsername",
    "loginPassword",
    "loginError",
    "signupEntryButton",
    "forgotPasswordButton",
    "passwordResetRequestForm",
    "passwordResetLookup",
    "passwordResetRequestButton",
    "passwordResetBackButton",
    "passwordResetStatus",
    "passwordResetCompleteForm",
    "passwordResetNewPassword",
    "passwordResetCompleteButton",
    "passwordResetCompleteBackButton",
    "passwordResetCompleteStatus",
    "accountRequestForm",
    "requestUsername",
    "requestDisplayName",
    "requestEmail",
    "requestPhone",
    "requestEmailDomainHint",
    "requestGrade",
    "requestRole",
    "requestPassword",
    "requestNote",
    "submitAccountRequestButton",
    "requestBackButton",
    "accountRequestStatus",
    "signupForm",
    "signupEmailForm",
    "signupEmailHeading",
    "signupEmailHelp",
    "signupEmailButton",
    "signupEmailBackButton",
    "signupEmailMessage",
    "signupVerificationEmailField",
    "signupVerificationEmail",
    "signupVerificationDomainHint",
    "signupUsername",
    "signupDisplayName",
    "signupEmail",
    "signupPhone",
    "signupEmailDomainHint",
    "signupGrade",
    "signupPassword",
    "signupButton",
    "signupBackButton",
    "signupStatus",
    "logoutButton",
    "roomName",
    "serverPill",
    "currentUser",
    "connectionStatus",
    "buildBadge",
    "messageCount",
    "fileCount",
    "peerCount",
    "installButton",
    "notificationsButton",
    "siteNotice",
    "dashboardView",
    "dashboardState",
    "dashboardGrid",
    "dashboardAnnouncementList",
    "dashboardReportList",
    "dashboardProfileUpdateList",
    "onboardingPanel",
    "onboardingTitle",
    "onboardingSubtitle",
    "onboardingSteps",
    "dismissOnboardingButton",
    "showOnboardingButton",
    "phoneInstallGuide",
    "phoneInstallGuideButton",
    "presenceList",
    "mentionList",
    "messagesView",
    "dmsView",
    "secretView",
    "friendsView",
    "profileView",
    "storeView",
    "filesView",
    "docsView",
    "docsToggleListButton",
    "newInnerDocButton",
    "deleteInnerDocButton",
    "innerDocList",
    "innerDocForm",
    "innerDocTitle",
    "innerDocType",
    "innerDocBody",
    "innerDocPage",
    "docNewSlideButton",
    "innerDocShareTarget",
    "shareInnerDocButton",
    "docDownloadHtmlButton",
    "docDownloadTextButton",
    "innerDocStatus",
    "innerDocWordCount",
    "browserView",
    "publicBrowserForm",
    "publicBrowserUrl",
    "publicBrowserOpenButton",
    "publicBrowserFullTabButton",
    "publicBrowserShareButton",
    "publicBrowserShareTitle",
    "publicBrowserShareType",
    "publicBrowserShareTarget",
    "publicBrowserSendButton",
    "publicBrowserStatus",
    "publicBrowserFrame",
    "chessView",
    "chessFrame",
    "gameLauncherList",
    "gameStatus",
    "openChessButton",
    "continueChessButton",
    "shareChessButton",
    "voiceView",
    "screenView",
    "moderatorView",
    "domainView",
    "adminView",
    "featureReleasesNavButton",
    "featureReleasesForm",
    "releaseFeature",
    "releaseMode",
    "releaseDateField",
    "releaseDate",
    "saveFeatureRelease",
    "featureReleaseStatus",
    "featureReleaseList",
    "recallLauncher",
    "hmdView",
    "domainNavButton",
    "moderatorNavButton",
    "adminNavButton",
    "hmdNavButton",
    "messageState",
    "roomSelect",
    "inviteJoinForm",
    "inviteCodeInput",
    "joinInviteButton",
    "messageList",
    "messageJumpBottomButton",
    "messageForm",
    "messageInput",
    "messageAttachment",
    "messageSelfieInput",
    "messageSelfieButton",
    "messageStickerImport",
    "messageStickerPublic",
    "messageStickerSearch",
    "messageStickerList",
    "messageStickerScope",
    "messageStickerPanel",
    "sendMessageButton",
    "dmState",
    "dmPeerSelect",
    "dmGroupForm",
    "dmGroupName",
    "dmGroupMembers",
    "createDmGroupButton",
    "deleteDmGroupButton",
    "shareLinkForm",
    "shareLinkTitle",
    "shareLinkUrl",
    "shareLinkType",
    "shareLinkTarget",
    "shareLinkButton",
    "dmCallPanel",
    "dmCallState",
    "dmVoiceCallButton",
    "dmVideoCallButton",
    "dmShareScreenButton",
    "openDmAppearanceButton",
    "dmStopScreenButton",
    "dmLeaveCallButton",
    "incomingCallBanner",
    "incomingCallText",
    "dmAnswerCallButton",
    "dmDeclineCallButton",
    "dmLocalCallPreview",
    "dmRemoteCallList",
    "dmScreenVideo",
    "dmScreenEmpty",
    "dmList",
    "dmJumpBottomButton",
    "dmForm",
    "dmInput",
    "dmAttachment",
    "dmSelfieInput",
    "dmSelfieButton",
    "dmStickerImport",
    "dmStickerPublic",
    "dmStickerSearch",
    "dmStickerList",
    "dmStickerScope",
    "dmStickerPanel",
    "dmSecret",
    "sendDmButton",
    "secretNavButton",
    "secretState",
    "secretMessageList",
    "secretMessageForm",
    "secretMessageInput",
    "secretMessageAttachment",
    "sendSecretMessageButton",
    "friendRequestForm",
    "friendSearchInput",
    "friendGradeSearch",
    "friendGradeSearchButton",
    "friendUserSelect",
    "friendCandidateList",
    "sendFriendRequestButton",
    "friendAlphaFilter",
    "friendList",
    "friendRequestList",
    "friendState",
    "profileForm",
    "profilePreview",
    "profilePreviewBanner",
    "profilePreviewAvatar",
    "profilePreviewName",
    "profilePreviewStatus",
    "profileDisplayName",
    "profileAvatarFile",
    "profileAvatarUrl",
    "clearProfileAvatarButton",
    "profileBannerUrl",
    "profileBadges",
    "profileStatus",
    "profileCustomStatus",
    "profileGrade",
    "profileEmail",
    "profilePhone",
    "profileTheme",
    "profileVisualStyle",
    "profileThemeImageFile",
    "profileThemeImageUrl",
    "profileThemePhotoPreview",
    "profileThemePhotoStatus",
    "clearProfileThemeImageButton",
    "profilePhotoColoursButton",
    "customThemeFields",
    "profileThemeBg",
    "profileThemeSurface",
    "profileThemeInk",
    "profileThemeAccent",
    "profileBio",
    "profileInvisible",
    "saveProfileButton",
    "uploadForm",
    "fileInput",
    "filePickerSummary",
    "fileCategory",
    "privateUpload",
    "fileReleaseRoom",
    "fileReleaseAt",
    "uploadButton",
    "takePhotoButton",
    "pauseUploadButton",
    "uploadQueue",
    "uploadStatus",
    "fileList",
    "storeList",
    "orderList",
    "voiceState",
    "voiceRoomSelect",
    "joinVoiceButton",
    "joinVideoButton",
    "leaveVoiceButton",
    "muteVoiceButton",
    "deafenVoiceButton",
    "cameraVoiceButton",
    "localCallPreview",
    "voiceMediaGrid",
    "voiceSoundboard",
    "voicePeerList",
    "remoteAudioList",
    "screenStatus",
    "startShareButton",
    "stopShareButton",
    "remoteVideo",
    "emptyScreen",
    "localVideo",
    "peerList",
    "vpnState",
    "vpnForm",
    "vpnUsername",
    "vpnPassword",
    "vpnLocation",
    "vpnEnabled",
    "saveVpnButton",
    "vpnLocationStatus",
    "vpnUserStatus",
    "vpnPasswordStatus",
    "serverStateText",
    "serverForm",
    "roomNameInput",
    "signupMode",
    "requireContact",
    "acceptedEmailDomains",
    "adminContactEmail",
    "passwordResetEnabled",
    "requireProfileUpdate",
    "triggerProfileUpdateButton",
    "clearProfileUpdateButton",
    "reportEmails",
    "emailReports",
    "emailAccounts",
    "emailAnnouncements",
    "emailLoginFailures",
    "strikeEmails",
    "moderatorLogAccessUsers",
    "emailGeneral",
    "emailContactNoreply",
    "emailContactReports",
    "emailContactSecurity",
    "emailContactSupport",
    "emailContactAdmin",
    "testEmailRoute",
    "reportRetentionDays",
    "chessUrlInput",
    "gameLinksInput",
    "persistentDefaultEnabled",
    "persistentGrades",
    "persistentRoles",
    "persistentRooms",
    "testEmailButton",
    "emailStatusText",
    "serverEnabled",
    "saveServerButton",
    "shutdownServerButton",
    "restartServerButton",
    "passwordForm",
    "ownerPasswordForm",
    "ownerFailsafePanel",
    "ownerFailsafeStatus",
    "ownerFailsafeCodeForm",
    "ownerFailsafeCurrentPassword",
    "ownerFailsafeRecoveryCode",
    "saveOwnerFailsafeCodeButton",
    "ownerFailsafeUnlockForm",
    "ownerFailsafeUnlockCode",
    "unlockOwnerFailsafeButton",
    "ownerCheckinStatus",
    "ownerCheckinScheduleForm",
    "ownerCheckinTime",
    "saveOwnerCheckinScheduleButton",
    "ownerCheckinForm",
    "ownerCheckinCode",
    "submitOwnerCheckinButton",
    "testOwnerCheckinButton",
    "createAccountForm",
    "promoteExistingAdminForm",
    "promoteExistingAdminUser",
    "promoteExistingAdminButton",
    "delegatedAdminFeaturesForm",
    "delegatedAdminUser",
    "delegatedAdminStrikes",
    "delegatedAdminRoomControls",
    "delegatedAdminReports",
    "delegatedAdminAuditLogs",
    "delegatedAdminMemberActions",
    "delegatedAdminContentModeration",
    "saveDelegatedAdminFeaturesButton",
    "accountManager",
    "showAllAccountsButton",
    "toggleAccountListButton",
    "accountListWrap",
    "accountSort",
    "accountGradeFilter",
    "accountSearchInput",
    "accountList",
    "accountDetailPanel",
    "accountDetailTitle",
    "accountDetailSubtitle",
    "accountDetailBody",
    "openAccountDetailTabButton",
    "wipeAccountBrowserHistoryButton",
    "closeAccountDetailButton",
    "currentPassword",
    "nextPassword",
    "resetUser",
    "resetPassword",
    "resetPasswordButton",
    "newAccountUsername",
    "newAccountPassword",
    "newAccountRole",
    "newAccountPersistent",
    "createAccountButton",
    "featureLockForm",
    "adminFeatureLockSlot",
    "moderatorFeatureLockSlot",
    "featureLockPanel",
    "adminFeatureLockPanelSlot",
    "moderatorFeatureLockPanelSlot",
    "moderatorRoomList",
    "moderatorRoomControlsPanel",
    "moderatorReportsPanel",
    "moderatorStrikesPanel",
    "moderatorAttendancePanel",
    "moderatorAttendanceForm",
    "moderatorAttendanceRoom",
    "moderatorAttendanceDate",
    "loadModeratorAttendanceButton",
    "saveModeratorAttendanceButton",
    "moderatorAttendanceSummary",
    "moderatorAttendanceList",
    "moderatorReportList",
    "moderatorScope",
    "moderatorRoomCount",
    "moderatorReportCount",
    "moderatorLimitCount",
    "moderatorAccountSearchForm",
    "moderatorAccountSearch",
    "moderatorAccountSearchButton",
    "moderatorAccountList",
    "featureName",
    "featureMinutes",
    "featureStartAt",
    "featureEndAt",
    "featureLockRoom",
    "featureLockRoles",
    "classExemptionControls",
    "featureExemptionGrade",
    "featureExemptionMinutes",
    "saveFeatureExemptionButton",
    "featureLockRolesLabel",
    "featureLockScopeNote",
    "featureReason",
    "featureScheduleId",
    "featureScheduleStartTime",
    "featureScheduleEndTime",
    "featureScheduleRepeats",
    "cancelFeatureScheduleEditButton",
    "saveFeatureLockButton",
    "featureLockList",
    "featureVisibilityForm",
    "visibilityFeatureName",
    "visibilityHidden",
    "visibilityAllowedUsers",
    "saveFeatureVisibilityButton",
    "featureVisibilityList",
    "secretMessagingForm",
    "secretMessagingUsers",
    "saveSecretMessagingButton",
    "paywallForm",
    "paywallFeatureName",
    "paywallItemId",
    "paywallEnabled",
    "paywallMessage",
    "savePaywallButton",
    "paywallList",
    "quickEditForm",
    "quickAppName",
    "quickConnectedLabel",
    "quickDisconnectedLabel",
    "quickServerOnLabel",
    "quickServerOffLabel",
    "quickVersionLabel",
    "quickUpdateTitle",
    "quickUpdateNote",
    "quickNotice",
    "quickGlobalTheme",
    "quickGlobalVisualStyle",
    "quickAccent",
    "quickDensity",
    "quickRounded",
    "quickCustomCss",
    "saveQuickEditButton",
    "announcementForm",
    "announcementTitle",
    "announcementMessage",
    "announcementScope",
    "announcementRoomLabel",
    "announcementRoom",
    "sendAnnouncementButton",
    "announcementList",
    "roomForm",
    "newRoomName",
    "newRoomIcon",
    "newRoomCategory",
    "newRoomPassword",
    "newRoomTheme",
    "newRoomPrivate",
    "newRoomInviteOnly",
    "createRoomButton",
    "roomManagerList",
    "storeItemForm",
    "storeItemName",
    "storeItemPrice",
    "storeItemCurrency",
    "storeItemPaymentLink",
    "storeItemDescription",
    "createStoreItemButton",
    "adminStoreList",
    "adminOrderList",
    "aiForm",
    "aiKeyForm",
    "aiState",
    "aiPrompt",
    "aiApiKey",
    "aiBaseUrl",
    "aiModel",
    "askAiButton",
    "saveAiKeyButton",
    "clearAiKeyButton",
    "aiResponseList",
    "aiSecurityPanel",
    "aiSecurityStatus",
    "aiSecurityFlagList",
    "refreshAiSecurityFlagsButton",
    "adminAutomodForm",
    "adminAutomodEnabled",
    "adminAutomodWindow",
    "adminAutomodMax",
    "adminAutomodWords",
    "saveAdminAutomodButton",
    "adminDmFilter",
    "adminDmList",
    "adminReadReceiptList",
    "createBackupButton",
    "backupList",
    "accountRequestList",
    "liveIpList",
    "reportList",
    "exportModerationLogsButton",
    "moderationLogList",
    "moderatorAuditPanel",
    "moderatorAuditList",
    "moderatorExportLogsButton",
    "logList",
    "exportLogsButton",
    "logSearchInput",
    "logDateInput",
    "serviceScaleForm",
    "serviceScaleList",
    "serviceScaleCostSummary",
    "domainBillSummary",
    "saveServiceScaleButton",
    "adminBrowserForm",
    "adminBrowserUrl",
    "adminBrowserOpenButton",
    "adminBrowserNewTabButton",
    "adminBrowserShareButton",
    "adminBrowserStatus",
    "adminBrowserFrame",
    "browserPolicyForm",
    "browserAllowOnly",
    "browserAllowedSites",
    "browserBlockedSites",
    "saveBrowserPolicyButton",
    "wipeLogsButton",
    "wipeReportsButton",
    "wipeUploadsButton",
    "wipeRoomsButton",
    "hmdState",
    "devConfigForm",
    "devEmergencyMode",
    "devMetricsEnabled",
    "devTheme",
    "saveDevConfigButton",
    "hmdMetricGrid",
    "databaseList",
    "storageList",
    "localhostToolList",
    "botForm",
    "botName",
    "botDescription",
    "botEnabled",
    "createBotButton",
    "botList",
    "pluginForm",
    "pluginName",
    "pluginHook",
    "pluginNotes",
    "pluginEnabled",
    "createPluginButton",
    "pluginList",
    "automodForm",
    "automodEnabled",
    "automodWindow",
    "automodMax",
    "automodWords",
    "saveAutomodButton",
    "toast",
    "cornerAd",
  ].forEach((id) => {
    els[id] = document.getElementById(id);
  });
}

function bindEvents() {
  if (els.sidebarToggleButton) els.sidebarToggleButton.addEventListener("click", toggleSidebar);
  if (els.sidebarBackdrop) els.sidebarBackdrop.addEventListener("click", closeSidebar);
  els.loginForm.addEventListener("submit", handleLogin);
  if (els.signupEntryButton) els.signupEntryButton.addEventListener("click", openSignupChoice);
  if (els.forgotPasswordButton) els.forgotPasswordButton.addEventListener("click", showPasswordResetRequest);
  if (els.passwordResetRequestForm) els.passwordResetRequestForm.addEventListener("submit", requestPasswordReset);
  if (els.passwordResetBackButton) els.passwordResetBackButton.addEventListener("click", showLogin);
  if (els.passwordResetCompleteForm) els.passwordResetCompleteForm.addEventListener("submit", completePasswordReset);
  if (els.passwordResetCompleteBackButton) els.passwordResetCompleteBackButton.addEventListener("click", showLogin);
  if (els.requestBackButton) els.requestBackButton.addEventListener("click", closeSignupChoice);
  if (els.signupBackButton) els.signupBackButton.addEventListener("click", closeSignupChoice);
  els.accountRequestForm.addEventListener("submit", submitAccountRequest);
  els.signupForm.addEventListener("submit", handleSignup);
  els.signupEmailForm.addEventListener("submit", submitSignupEmail);
  els.signupEmailBackButton.addEventListener("click", () => {
    clearSignupEmailLink();
    closeSignupChoice();
    els.loginUsername.focus();
  });
  els.logoutButton.addEventListener("click", handleLogout);
  els.roomSelect.addEventListener("change", () => {
    state.selectedRoomId = els.roomSelect.value || "main";
    unlockRoomIfNeeded(state.selectedRoomId);
    saveUiState();
    renderMessages();
    updateControls();
  });
  els.inviteJoinForm.addEventListener("submit", joinInvite);
  els.messageForm.addEventListener("submit", sendMessage);
  els.messageList.addEventListener("scroll", () => {
    updateJumpButton(els.messageList, els.messageJumpBottomButton);
    saveScrollPosition("messages", state.selectedRoomId || "main", els.messageList);
  });
  els.messageJumpBottomButton.addEventListener("click", () => scrollToBottom(els.messageList, true));
  els.messageSelfieButton.addEventListener("click", () => els.messageSelfieInput.click());
  els.messageSelfieInput.addEventListener("change", () => sendSelfie("message"));
  if (els.messageStickerImport) els.messageStickerImport.addEventListener("change", () => importStickersFromInput(els.messageStickerImport, "message"));
  if (els.messageStickerSearch) els.messageStickerSearch.addEventListener("input", () => {
    state.stickerSearch.message = els.messageStickerSearch.value;
    renderStickerPickers();
  });
  els.dmPeerSelect.addEventListener("change", () => {
    state.selectedDmUser = els.dmPeerSelect.value;
    saveUiState();
    renderDms();
    renderDmCall();
    updateControls();
  });
  els.dmForm.addEventListener("submit", sendDm);
  els.dmList.addEventListener("scroll", () => {
    updateJumpButton(els.dmList, els.dmJumpBottomButton);
    saveScrollPosition("dm", receiptTargetForCurrentDm(), els.dmList);
  });
  els.dmJumpBottomButton.addEventListener("click", () => scrollToBottom(els.dmList, true));
  els.dmSelfieButton.addEventListener("click", () => els.dmSelfieInput.click());
  els.dmSelfieInput.addEventListener("change", () => sendSelfie("dm"));
  if (els.dmStickerImport) els.dmStickerImport.addEventListener("change", () => importStickersFromInput(els.dmStickerImport, "dm"));
  if (els.dmStickerSearch) els.dmStickerSearch.addEventListener("input", () => {
    state.stickerSearch.dm = els.dmStickerSearch.value;
    renderStickerPickers();
  });
  for (const target of ["message", "dm"]) {
    els[`${target}StickerScope`]?.addEventListener("change", renderStickerPickers);
    els[`${target}StickerPanel`]?.addEventListener("toggle", () => {
      if (els[`${target}StickerPanel`].open) void refreshStickerLibrary();
    });
  }
  if (els.secretMessageForm) els.secretMessageForm.addEventListener("submit", sendSecretMessage);
  els.dmGroupForm.addEventListener("submit", createDmGroup);
  els.deleteDmGroupButton.addEventListener("click", deleteCurrentDmGroup);
  if (els.shareLinkForm) els.shareLinkForm.addEventListener("submit", shareLinkToFriends);
  document.querySelectorAll("#dmsView .dm-tool-card").forEach((card) => {
    card.addEventListener("toggle", () => {
      if (!card.open) return;
      document.querySelectorAll("#dmsView .dm-tool-card").forEach((otherCard) => {
        if (otherCard !== card) otherCard.open = false;
      });
    });
  });
  if (els.shareChessButton) els.shareChessButton.addEventListener("click", () => {
    const game = selectedGameLink();
    fillShareLink(game.url, game.name || "Game", "app");
  });
  document.getElementById("saveSchoolLinkForm").addEventListener("submit", saveSchoolLink);
  if (els.docsToggleListButton) els.docsToggleListButton.addEventListener("click", toggleDocsList);
  if (els.newInnerDocButton) els.newInnerDocButton.addEventListener("click", newInnerDoc);
  if (els.deleteInnerDocButton) els.deleteInnerDocButton.addEventListener("click", deleteInnerDoc);
  if (els.innerDocType) els.innerDocType.addEventListener("change", syncInnerDocMode);
  if (els.docNewSlideButton) els.docNewSlideButton.addEventListener("click", insertInnerSlide);
  if (els.docDownloadHtmlButton) els.docDownloadHtmlButton.addEventListener("click", () => downloadInnerDoc("html"));
  if (els.docDownloadTextButton) els.docDownloadTextButton.addEventListener("click", () => downloadInnerDoc("txt"));
  if (els.innerDocForm) els.innerDocForm.addEventListener("submit", saveInnerDoc);
  if (els.shareInnerDocButton) els.shareInnerDocButton.addEventListener("click", shareInnerDoc);
  document.querySelectorAll("[data-doc-command],[data-doc-block]").forEach((button) => button.addEventListener("click", handleDocTool));
  if (els.innerDocPage) {
    els.innerDocPage.addEventListener("input", () => {
      updateInnerDocHiddenBody();
      updateInnerDocStats();
    });
    els.innerDocPage.addEventListener("paste", cleanInnerDocPaste);
  }
  if (els.publicBrowserForm) els.publicBrowserForm.addEventListener("submit", openPublicBrowser);
  if (els.publicBrowserFullTabButton) els.publicBrowserFullTabButton.addEventListener("click", openPublicBrowserFullTab);
  if (els.publicBrowserShareButton) els.publicBrowserShareButton.addEventListener("click", sharePublicBrowserLink);
  if (els.publicBrowserSendButton) els.publicBrowserSendButton.addEventListener("click", sendPublicBrowserLink);
  els.dmVoiceCallButton.addEventListener("click", () => startDmCall(false));
  els.dmVideoCallButton.addEventListener("click", () => startDmCall(true));
  els.dmShareScreenButton.addEventListener("click", () => startDmScreenShare());
  if (els.openDmAppearanceButton) els.openDmAppearanceButton.addEventListener("click", () => showView("profile"));
  els.dmStopScreenButton.addEventListener("click", () => stopShare());
  els.dmLeaveCallButton.addEventListener("click", leaveVoice);
  els.dmAnswerCallButton.addEventListener("click", answerIncomingCall);
  els.dmDeclineCallButton.addEventListener("click", clearIncomingCall);
  els.friendRequestForm.addEventListener("submit", sendFriendRequest);
  if (els.friendSearchInput) {
    els.friendSearchInput.addEventListener("input", () => {
      state.friendSearch = els.friendSearchInput.value;
      state.friendSearchGeneration = (state.friendSearchGeneration || 0) + 1;
      state.friendSearchController?.abort();
      state.friendAlphaFilter = "";
      window.clearTimeout(state.friendSearchTimer);
      state.friendSearchTimer = window.setTimeout(loadFriendCandidates, 220);
      renderFriends();
    });
  }
  if (els.friendAlphaFilter) {
    els.friendAlphaFilter.addEventListener("click", (event) => {
      const button = event.target.closest("[data-friend-letter]");
      if (!button) return;
      const letter = button.dataset.friendLetter || "";
      state.friendAlphaFilter = state.friendAlphaFilter === letter ? "" : letter;
      renderFriends();
    });
  }
  if (els.friendGradeSearchButton) els.friendGradeSearchButton.addEventListener("click", searchFriendsByGrade);
  if (els.friendGradeSearch) {
    els.friendGradeSearch.addEventListener("change", () => {
      state.friendGradeFilter = els.friendGradeSearch.value || "";
      state.friendSearch = "";
      state.friendAlphaFilter = "";
      if (els.friendSearchInput) els.friendSearchInput.value = "";
      if (state.friendGradeFilter) loadFriendCandidates();
      else renderFriends();
    });
  }
  els.profileForm.addEventListener("submit", saveProfile);
  els.profileTheme.addEventListener("change", () => {
    captureAppearanceDraft();
    applyProfileTheme(els.profileTheme.value);
    updateProfilePreview();
    saveAppearance();
  });
  if (els.profileVisualStyle) {
    els.profileVisualStyle.addEventListener("change", () => {
      captureAppearanceDraft();
      applyProfileTheme();
      updateProfilePreview();
      saveAppearance();
    });
  }
  if (els.profileAvatarFile) els.profileAvatarFile.addEventListener("change", handleProfileAvatarFile);
  if (els.clearProfileAvatarButton) els.clearProfileAvatarButton.addEventListener("click", clearProfileAvatar);
  if (els.profileThemeImageFile) els.profileThemeImageFile.addEventListener("change", handleProfileThemeImageFile);
  if (els.clearProfileThemeImageButton) els.clearProfileThemeImageButton.addEventListener("click", clearProfileThemeImage);
  if (els.profilePhotoColoursButton) els.profilePhotoColoursButton.addEventListener("click", useProfilePhotoColours);
  [els.profileDisplayName, els.profileAvatarUrl, els.profileBannerUrl, els.profileStatus, els.profileCustomStatus, els.profileThemeBg, els.profileThemeSurface, els.profileThemeInk, els.profileThemeAccent].forEach((input) => {
    if (input) input.addEventListener("input", () => {
      if ([els.profileThemeBg, els.profileThemeSurface, els.profileThemeInk, els.profileThemeAccent].includes(input)) captureAppearanceDraft();
      updateProfilePreview();
    });
  });
  [els.profileThemeBg, els.profileThemeSurface, els.profileThemeInk, els.profileThemeAccent].forEach((input) => {
    input?.addEventListener("change", () => {
      els.profileTheme.value = "custom";
      captureAppearanceDraft();
      applyProfileTheme();
      updateProfilePreview();
      saveAppearance();
    });
  });
  els.uploadForm.addEventListener("submit", uploadFile);
  els.pauseUploadButton.addEventListener("click", () => {
    els.pauseUploadButton.disabled = true;
    filesUploadController?.abort();
  });
  els.openChessButton.addEventListener("click", () => openSelectedGameInFrame());
  els.continueChessButton.addEventListener("click", () => {
    window.open(selectedGameLink().url, "_blank", "noopener");
  });
  els.fileInput.addEventListener("change", () => {
    updateFilePickerSummary();
    updateControls();
    renderUploadQueue();
  });
  els.fileList.addEventListener("dragover", (event) => event.preventDefault());
  els.fileList.addEventListener("drop", handleFileDrop);
  els.messageInput.addEventListener("input", () => sendTyping("messages", state.selectedRoomId || "main"));
  els.dmInput.addEventListener("input", () => sendTyping("dms", state.selectedDmUser || ""));
  const dmActions = document.querySelector("#dmsView .dm-more-menu");
  const closeDmActions = () => {
    dmActions.open = false;
    focusWithoutJump(dmActions.querySelector("summary"));
  };
  dmActions.querySelector(".dm-more-close").addEventListener("click", closeDmActions);
  dmActions.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !dmActions.open) return;
    event.preventDefault();
    closeDmActions();
  });
  els.joinVoiceButton.addEventListener("click", () => joinVoice(false));
  els.joinVideoButton.addEventListener("click", () => joinVoice(true));
  els.leaveVoiceButton.addEventListener("click", leaveVoice);
  els.muteVoiceButton.addEventListener("click", toggleVoiceMute);
  els.deafenVoiceButton.addEventListener("click", toggleVoiceDeafen);
  els.cameraVoiceButton.addEventListener("click", toggleVoiceCamera);
  els.startShareButton.addEventListener("click", startShare);
  els.stopShareButton.addEventListener("click", stopShare);
  els.vpnForm.addEventListener("submit", saveVpn);
  els.serverForm.addEventListener("submit", saveServer);
  els.testEmailButton.addEventListener("click", sendTestEmail);
  els.shutdownServerButton.addEventListener("click", () => setServerPower(false));
  els.restartServerButton.addEventListener("click", () => setServerPower(true));
  els.passwordForm.addEventListener("submit", changePassword);
  els.ownerPasswordForm.addEventListener("submit", resetUserPassword);
  els.ownerFailsafeCodeForm.addEventListener("submit", saveOwnerFailsafeCode);
  els.ownerFailsafeUnlockForm.addEventListener("submit", unlockOwnerFailsafe);
  els.ownerCheckinScheduleForm.addEventListener("submit", saveOwnerCheckinSchedule);
  els.ownerCheckinForm.addEventListener("submit", submitOwnerCheckin);
  els.testOwnerCheckinButton.addEventListener("click", sendTestOwnerCheckin);
  els.createAccountForm.addEventListener("submit", createAccount);
  els.promoteExistingAdminForm.addEventListener("submit", promoteExistingAdmin);
  els.delegatedAdminFeaturesForm.addEventListener("submit", saveDelegatedAdminFeatures);
  els.delegatedAdminUser.addEventListener("change", renderDelegatedAdminFeatures);
  els.moderatorAccountSearchForm.addEventListener("submit", searchModeratorAccounts);
  if (els.moderatorAttendanceForm) els.moderatorAttendanceForm.addEventListener("submit", saveModeratorAttendance);
  if (els.loadModeratorAttendanceButton) els.loadModeratorAttendanceButton.addEventListener("click", () => loadModeratorAttendance());
  if (els.moderatorAttendanceRoom) els.moderatorAttendanceRoom.addEventListener("change", () => loadModeratorAttendance());
  if (els.moderatorAttendanceDate) els.moderatorAttendanceDate.addEventListener("change", () => loadModeratorAttendance());
  els.accountSearchInput.addEventListener("input", () => {
    state.accountSearch = els.accountSearchInput.value.trim().toLowerCase();
    state.accountShowAll = false;
    state.accountListCollapsed = false;
    state.selectedAccountDetails = "";
    renderUsers();
  });
  if (els.accountGradeFilter) {
    els.accountGradeFilter.addEventListener("change", () => {
      state.accountGradeFilter = els.accountGradeFilter.value || "";
      state.accountShowAll = false;
      state.accountListCollapsed = false;
      renderUsers();
    });
  }
  if (els.accountSort) {
    els.accountSort.addEventListener("change", () => {
      state.accountSort = els.accountSort.value === "class" ? "class" : "alphabetical";
      try { localStorage.setItem("innerAccountSort", state.accountSort); } catch (error) {}
      renderUsers();
    });
  }
  if (els.showAllAccountsButton) {
    els.showAllAccountsButton.addEventListener("click", () => {
      state.accountShowAll = !state.accountShowAll;
      try { localStorage.setItem("innerAccountShowAllV194", state.accountShowAll ? "1" : "0"); } catch (error) {}
      renderUsers();
    });
  }
  if (els.toggleAccountListButton) {
    els.toggleAccountListButton.addEventListener("click", () => {
      state.accountListCollapsed = !state.accountListCollapsed;
      try { localStorage.setItem("innerAccountListCollapsedV194", state.accountListCollapsed ? "1" : "0"); } catch (error) {}
      renderUsers();
    });
  }
  if (els.closeAccountDetailButton) {
    els.closeAccountDetailButton.addEventListener("click", () => {
      state.selectedAccountDetails = "";
      state.accountDetailFiles = { username: "", files: [], loading: false, error: "" };
      renderAccountDetails();
    });
  }
  if (els.wipeAccountBrowserHistoryButton) els.wipeAccountBrowserHistoryButton.addEventListener("click", wipeSelectedAccountBrowserHistory);
  if (els.openAccountDetailTabButton) els.openAccountDetailTabButton.addEventListener("click", openSelectedAccountDetailTab);
  els.featureLockForm.addEventListener("submit", saveFeatureLock);
  els.saveFeatureExemptionButton.addEventListener("click", saveFeatureExemption);
  if (els.cancelFeatureScheduleEditButton) els.cancelFeatureScheduleEditButton.addEventListener("click", resetFeatureScheduleEditor);
  if (els.featureVisibilityForm) els.featureVisibilityForm.addEventListener("submit", saveFeatureVisibility);
  els.featureReleasesForm.addEventListener("submit", saveFeatureRelease);
  els.releaseFeature.addEventListener("change", loadFeatureReleaseFields);
  els.releaseMode.addEventListener("change", syncReleaseDateField);
  if (els.visibilityFeatureName) els.visibilityFeatureName.addEventListener("change", renderFeatureVisibility);
  if (els.secretMessagingForm) els.secretMessagingForm.addEventListener("submit", saveSecretMessaging);
  if (els.paywallForm) els.paywallForm.addEventListener("submit", savePaywall);
  if (els.paywallFeatureName) els.paywallFeatureName.addEventListener("change", renderPaywalls);
  els.quickEditForm.addEventListener("submit", saveQuickEdit);
  els.announcementForm.addEventListener("submit", sendAnnouncement);
  els.announcementScope.addEventListener("change", renderAnnouncements);
  els.roomForm.addEventListener("submit", createRoom);
  els.storeItemForm.addEventListener("submit", createStoreItem);
  els.aiForm.addEventListener("submit", askAi);
  els.aiKeyForm.addEventListener("submit", saveAiKey);
  els.clearAiKeyButton.addEventListener("click", clearAiKey);
  if (els.refreshAiSecurityFlagsButton) els.refreshAiSecurityFlagsButton.addEventListener("click", () => loadAiSecurityFlags(true));
  els.devConfigForm.addEventListener("submit", saveDevConfig);
  els.botForm.addEventListener("submit", createBot);
  els.pluginForm.addEventListener("submit", createPlugin);
  els.automodForm.addEventListener("submit", saveAutomod);
  els.adminAutomodForm.addEventListener("submit", saveAdminAutomod);
  els.serviceScaleForm.addEventListener("submit", saveServiceScale);
  els.adminBrowserForm.addEventListener("submit", openAdminBrowser);
  els.adminBrowserNewTabButton.addEventListener("click", openAdminBrowserNewTab);
  if (els.adminBrowserShareButton) els.adminBrowserShareButton.addEventListener("click", shareAdminBrowserLink);
  if (els.browserPolicyForm) els.browserPolicyForm.addEventListener("submit", saveBrowserPolicy);
  els.adminDmFilter.addEventListener("change", () => {
    state.adminDmFilter = els.adminDmFilter.value || "all";
    renderAdminDms();
  });
  els.logSearchInput.addEventListener("input", () => {
    state.logSearch = els.logSearchInput.value.trim().toLowerCase();
    renderLogs();
    renderReports();
  });
  els.logDateInput.addEventListener("change", () => {
    state.logDate = els.logDateInput.value;
    renderLogs();
    renderReports();
  });
  els.exportLogsButton.addEventListener("click", () => exportLogs("system"));
  els.exportModerationLogsButton.addEventListener("click", () => exportLogs("moderation"));
  if (els.moderatorExportLogsButton) els.moderatorExportLogsButton.addEventListener("click", () => exportLogs("system"));
  els.createBackupButton.addEventListener("click", createBackup);
  els.wipeLogsButton.addEventListener("click", wipeLogs);
  els.wipeReportsButton.addEventListener("click", () => wipeUtility("reports"));
  if (els.triggerProfileUpdateButton) {
    els.triggerProfileUpdateButton.addEventListener("click", triggerProfileUpdateNow);
  }
  if (els.clearProfileUpdateButton) {
    els.clearProfileUpdateButton.addEventListener("click", clearProfileUpdateTrigger);
  }
  els.wipeUploadsButton.addEventListener("click", () => wipeUtility("uploads"));
  els.wipeRoomsButton.addEventListener("click", () => wipeUtility("rooms"));
  els.notificationsButton.addEventListener("click", handleNotifications);
  els.installButton.addEventListener("click", installApp);
  if (els.phoneInstallGuideButton) els.phoneInstallGuideButton.addEventListener("click", installApp);
  if (els.dismissOnboardingButton) els.dismissOnboardingButton.addEventListener("click", dismissOnboarding);
  if (els.showOnboardingButton) els.showOnboardingButton.addEventListener("click", showOnboarding);

  const handleNavButton = (event) => {
    const button = event.target && event.target.closest ? event.target.closest(".nav-button[data-view]") : null;
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
    showView(button.dataset.view);
    closeSidebar();
  };
  document.querySelectorAll(".nav-button").forEach((button) => {
    button.addEventListener("click", handleNavButton);
  });
  setupNavigationGroups();
  document.addEventListener("click", handleNavButton, true);
  document.addEventListener("pointerup", handleNavButton, true);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSidebar();
  });
  document.addEventListener("pointerdown", unlockRingtone, { once: true });
  document.querySelectorAll("[data-soundboard]").forEach((button) => {
    button.addEventListener("click", () => playSoundboard(button.dataset.soundboard, { broadcast: true }));
  });

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    state.installPrompt = event;
    els.installButton.textContent = "Install app";
  });

  window.addEventListener("appinstalled", () => {
    state.installPrompt = null;
    els.installButton.textContent = "Installed";
    notify("Inner installed");
  });

  window.addEventListener("popstate", () => {
    state.activeView = viewFromPath() || state.activeView || "dashboard";
    if (state.loggedIn) {
      showView(state.activeView, { updateHistory: false });
      renderAll();
    }
  });

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/service-worker.js").catch(() => {});
  }
}

function bindInputDraftProtection() {
  document.addEventListener("input", captureInputDraft, true);
  document.addEventListener("change", captureInputDraft, true);
  document.addEventListener("submit", (event) => clearFormDrafts(event.target), true);
  document.addEventListener("reset", (event) => window.setTimeout(() => clearFormDrafts(event.target), 0), true);
  startInputDraftRestoreLoop();
}

function captureInputDraft(event) {
  const input = event.target;
  if (!isDraftableInput(input)) return;
  inputDrafts.set(input, {
    value: input.value,
    checked: input.type === "checkbox" ? input.checked : undefined,
    selectionStart: typeof input.selectionStart === "number" ? input.selectionStart : null,
    selectionEnd: typeof input.selectionEnd === "number" ? input.selectionEnd : null,
  });
}

function clearFormDrafts(form) {
  if (!form || typeof form.querySelectorAll !== "function") return;
  form.querySelectorAll("input, textarea, select").forEach((input) => inputDrafts.delete(input));
}

function isDraftableInput(input) {
  if (!input || !input.matches || !input.matches("input, textarea, select")) return false;
  if (["button", "submit", "reset", "file", "hidden"].includes(input.type)) return false;
  return Boolean(input.id || input.name);
}

function startInputDraftRestoreLoop() {
  if (inputDraftRestoreTimer) return;
  inputDraftRestoreTimer = window.setInterval(() => {
    const active = document.activeElement;
    if (!isDraftableInput(active)) return;
    const draft = inputDrafts.get(active);
    if (!draft) return;
    restoreInputDraft(active, draft);
  }, 120);
}

function restoreInputDraft(input, draft) {
  if (!isDraftableInput(input) || !draft) return;
  if (input.type === "checkbox") {
    input.checked = Boolean(draft.checked);
    return;
  }
  if (input.value !== draft.value) input.value = draft.value;
  if (draft.selectionStart !== null && typeof input.setSelectionRange === "function") {
    try {
      input.setSelectionRange(draft.selectionStart, draft.selectionEnd);
    } catch (error) {}
  }
}

async function handleLogin(event) {
  event.preventDefault();
  if (window.ConnectifiPasskeys && !await window.ConnectifiPasskeys.beginPasswordLogin()) return;
  els.loginError.textContent = "";
  const submitButton = els.loginForm && els.loginForm.querySelector("button[type='submit']");

  try {
    if (submitButton) submitButton.disabled = true;
    const loginResult = await api("/api/login", {
      method: "POST",
      json: {
        username: els.loginUsername.value.trim(),
        password: els.loginPassword.value,
      },
    });
    els.loginPassword.value = "";
    // Let the user enter the app as soon as authentication succeeds; the
    // existing state request hydrates the workspace immediately afterwards.
    showApp();
    setConnection("Not live");
    void loadState().then(() => {
      if (loginResult.passkeyPrompt) window.ConnectifiPasskeys?.showSetupPrompt();
    }).catch((error) => showLogin(error.message || "Could not load workspace"));
  } catch (error) {
    els.loginError.textContent = error.message;
  } finally {
    if (submitButton) submitButton.disabled = false;
    window.ConnectifiPasskeys?.endPasswordLogin();
  }
}

async function submitAccountRequest(event) {
  event.preventDefault();
  els.accountRequestStatus.textContent = "Waiting for location permission";
  els.submitAccountRequestButton.disabled = true;

  try {
    const location = await getAccountRequestLocation();
    const data = await api("/api/account-requests", {
      method: "POST",
      json: {
        parentEmails: globalThis.ConnectifiStudentContacts?.read(document.getElementById("accountRequestForm")) || [],
        username: els.requestUsername.value.trim(),
        displayName: els.requestDisplayName.value.trim(),
        email: els.requestEmail ? els.requestEmail.value.trim() : "",
        phone: els.requestPhone ? els.requestPhone.value.trim() : "",
        grade: els.requestGrade ? els.requestGrade.value : "",
        requestedRole: els.requestRole.value,
        password: els.requestPassword.value,
        note: els.requestNote.value.trim(),
        location,
      },
    });
    els.accountRequestForm.reset();
    verifiedSignupEmail = "";
    closeSignupChoice();
    els.loginError.textContent = data.request
      ? "Request sent. An admin can approve it from the Admin panel."
      : "Request sent";
  } catch (error) {
    if (error.status === 403 && /verify your email/i.test(error.message)) {
      verifiedSignupEmail = "";
      showSignupEmailStage(error.message);
      focusSignupStep();
    } else els.accountRequestStatus.textContent = error.message || "Account request failed";
  } finally {
    els.submitAccountRequestButton.disabled = false;
  }
}

async function handleSignup(event) {
  event.preventDefault();
  els.signupStatus.textContent = "Waiting for location permission";
  els.signupButton.disabled = true;
  try {
    const location = await getAccountRequestLocation();
    await api("/api/signup", {
      method: "POST",
      json: {
        parentEmails: globalThis.ConnectifiStudentContacts?.read(document.getElementById("signupForm")) || [],
        username: els.signupUsername.value.trim(),
        displayName: els.signupDisplayName.value.trim(),
        email: els.signupEmail ? els.signupEmail.value.trim() : "",
        phone: els.signupPhone ? els.signupPhone.value.trim() : "",
        grade: els.signupGrade ? els.signupGrade.value : "",
        password: els.signupPassword.value,
        location,
      },
    });
    const username = els.signupUsername.value.trim();
    const password = els.signupPassword.value;
    els.signupForm.reset();
    verifiedSignupEmail = "";
    els.signupStatus.textContent = "Account created. Signing you in...";
    await api("/api/login", { method: "POST", json: { username, password } });
    await loadState();
  } catch (error) {
    if (error.status === 403 && /verify your email/i.test(error.message)) {
      verifiedSignupEmail = "";
      showSignupEmailStage(error.message);
      focusSignupStep();
    } else els.signupStatus.textContent = error.message || "Signup failed";
  } finally {
    els.signupButton.disabled = false;
  }
}

async function refreshSignupStatus() {
  const data = await api("/api/signup-status");
  state.settings = {
    ...state.settings,
    signupMode: data.signupMode || state.settings.signupMode,
    requireContact: typeof data.requireContact === "boolean" ? data.requireContact : state.settings.requireContact,
    acceptedEmailDomains: Array.isArray(data.acceptedEmailDomains) ? data.acceptedEmailDomains : state.settings.acceptedEmailDomains || [],
    passwordResetEnabled: typeof data.passwordResetEnabled === "boolean" ? data.passwordResetEnabled : state.settings.passwordResetEnabled,
    adminContactEmail: data.adminContactEmail || state.settings.adminContactEmail,
    serverEnabled: typeof data.serverEnabled === "boolean" ? data.serverEnabled : state.settings.serverEnabled,
  };
  if (els.signupStatus && data.signupMode !== "open") {
    els.signupStatus.textContent = "Open signup is currently off. Use Request account or ask an admin to set Admin > Server > Signup mode to Open signup.";
  } else if (els.signupStatus) {
    els.signupStatus.textContent = "Open signup is on.";
  }
  syncSignupModePanels(data.signupMode || state.settings.signupMode || "request");
  syncSignupDomainHints();
  if (els.forgotPasswordButton) {
    els.forgotPasswordButton.classList.toggle("hidden", state.settings.passwordResetEnabled === false);
  }
}

function syncSignupDomainHints() {
  const domains = Array.isArray(state.settings.acceptedEmailDomains) ? state.settings.acceptedEmailDomains : [];
  const text = domains.length ? `Use your approved email domain: ${domains.join(", ")}` : "";
  [els.requestEmailDomainHint, els.signupEmailDomainHint, els.signupVerificationDomainHint].forEach((hint) => {
    if (!hint) return;
    hint.textContent = text;
    hint.classList.toggle("hidden", !text);
  });
}

function syncSignupModePanels(mode) {
  const open = String(mode || "request") === "open";
  const expanded = Boolean(els.loginView && els.loginView.classList.contains("signup-expanded"));
  syncSignupEntryLabel(mode);
  const verified = Boolean(verifiedSignupEmail && !signupEmailToken);
  els.signupEmailForm.classList.toggle("hidden", !expanded || verified);
  els.accountRequestForm.classList.toggle("hidden", !expanded || open || !verified);
  els.signupForm.classList.toggle("hidden", !expanded || !open || !verified);
  if (verified) {
    els.signupEmail.value = verifiedSignupEmail;
    els.requestEmail.value = verifiedSignupEmail;
  }
}

function syncSignupEntryLabel(mode) {
  if (!els.signupEntryButton) return;
  const open = String(mode || "request") === "open";
  els.signupEntryButton.textContent = open ? "Create account" : "Request account";
  els.signupEntryButton.setAttribute("aria-label", open ? "Create account" : "Request account");
}

let verifiedSignupEmail = "";
let signupEmailToken = "";

function showSignupEmailStage(message = "") {
  const confirming = Boolean(signupEmailToken);
  els.signupEmailHeading.textContent = confirming ? "Confirm your email" : "Verify your email";
  els.signupEmailHelp.textContent = confirming ? "Confirm to finish setting up your student account." : "We’ll email you a link. Open it to continue your signup.";
  els.signupVerificationEmailField.classList.toggle("hidden", confirming);
  els.signupVerificationEmail.required = !confirming;
  els.signupEmailButton.textContent = confirming ? "Confirm email" : "Send verification link";
  els.signupEmailMessage.textContent = message;
  syncSignupDomainHints();
  if (confirming) els.signupVerificationDomainHint.classList.add("hidden");
  syncSignupModePanels(state.settings.signupMode || "request");
}

function clearSignupEmailLink() {
  signupEmailToken = "";
  if (!new URLSearchParams(location.hash.slice(1)).has("verify-email")) return;
  const url = new URL(location.href);
  url.hash = "";
  history.replaceState(history.state, "", url);
}

function handleSignupEmailLink() {
  const token = new URLSearchParams(location.hash.slice(1)).get("verify-email");
  if (!token) return false;
  showLogin("", { automaticPasskey: false });
  signupEmailToken = token;
  verifiedSignupEmail = "";
  els.loginView.classList.add("signup-expanded");
  showSignupEmailStage();
  els.signupEmailButton.focus();
  return true;
}

async function submitSignupEmail(event) {
  event.preventDefault();
  const confirming = Boolean(signupEmailToken);
  els.signupEmailButton.disabled = true;
  els.signupEmailMessage.textContent = confirming ? "Confirming email…" : "Sending verification link…";
  try {
    if (!confirming) {
      await api("/api/signup-email/send", { method: "POST", json: { email: els.signupVerificationEmail.value } });
      els.signupEmailMessage.textContent = "Check your email and open the verification link. It expires in 20 minutes.";
      return;
    }
    const data = await api("/api/signup-email/confirm", { method: "POST", json: { token: signupEmailToken } });
    verifiedSignupEmail = data.email;
    clearSignupEmailLink();
    if (data.email) {
      syncSignupModePanels(state.settings.signupMode || "request");
      focusSignupStep();
    }
  } catch (error) {
    if (confirming && error.status === 400) {
      clearSignupEmailLink();
      showSignupEmailStage(error.message);
    } else {
      els.signupEmailMessage.textContent = error.message;
    }
  } finally {
    els.signupEmailButton.disabled = false;
  }
}

function focusSignupStep() {
  const target = verifiedSignupEmail
    ? state.settings.signupMode === "open" ? els.signupUsername : els.requestUsername
    : els.signupVerificationEmail;
  target.focus();
}

function openSignupChoice() {
  els.loginView.classList.add("signup-expanded");
  showSignupEmailStage();
  focusSignupStep();
  void Promise.all([refreshSignupStatus(), api("/api/signup-email/status")]).then(([, data]) => {
    if (!els.loginView.classList.contains("signup-expanded") || signupEmailToken || !data.email) return;
    verifiedSignupEmail = data.email;
    syncSignupModePanels(state.settings.signupMode || "request");
    focusSignupStep();
  }).catch(() => {});
}

function closeSignupChoice() {
  els.loginView.classList.remove("signup-expanded");
  syncSignupModePanels(state.settings.signupMode || "request");
}

function hidePasswordResetPanels() {
  if (els.passwordResetRequestForm) els.passwordResetRequestForm.classList.add("hidden");
  if (els.passwordResetCompleteForm) els.passwordResetCompleteForm.classList.add("hidden");
}

function showPasswordResetRequest() {
  closeSignupChoice();
  if (els.loginView) els.loginView.classList.remove("signup-expanded");
  if (els.passwordResetCompleteForm) els.passwordResetCompleteForm.classList.add("hidden");
  if (els.passwordResetRequestForm) els.passwordResetRequestForm.classList.remove("hidden");
  if (els.passwordResetStatus) els.passwordResetStatus.textContent = state.settings.passwordResetEnabled === false
    ? `Password reset is off. Contact ${state.settings.adminContactEmail || "an admin"}.`
    : "";
  setTimeout(() => els.passwordResetLookup && els.passwordResetLookup.focus(), 0);
}

function handlePasswordResetTokenFromUrl() {
  const token = new URLSearchParams(window.location.search).get("reset");
  if (!token) return false;
  state.passwordResetToken = token;
  showLogin("", { keepPasswordReset: true });
  closeSignupChoice();
  if (els.passwordResetRequestForm) els.passwordResetRequestForm.classList.add("hidden");
  if (els.passwordResetCompleteForm) els.passwordResetCompleteForm.classList.remove("hidden");
  if (els.passwordResetCompleteStatus) els.passwordResetCompleteStatus.textContent = "Enter a new password for this reset link.";
  setTimeout(() => els.passwordResetNewPassword && els.passwordResetNewPassword.focus(), 0);
  return true;
}

async function requestPasswordReset(event) {
  event.preventDefault();
  if (!els.passwordResetRequestButton) return;
  try {
    els.passwordResetRequestButton.disabled = true;
    const data = await api("/api/password-reset/request", {
      method: "POST",
      json: { lookup: els.passwordResetLookup.value.trim() },
    });
    els.passwordResetStatus.textContent = data.message || "If that account has an email saved, a reset link was sent.";
  } catch (error) {
    els.passwordResetStatus.textContent = error.message;
  } finally {
    els.passwordResetRequestButton.disabled = false;
  }
}

async function completePasswordReset(event) {
  event.preventDefault();
  if (!els.passwordResetCompleteButton) return;
  try {
    els.passwordResetCompleteButton.disabled = true;
    await api("/api/password-reset/complete", {
      method: "POST",
      json: {
        token: state.passwordResetToken || new URLSearchParams(window.location.search).get("reset") || "",
        nextPassword: els.passwordResetNewPassword.value,
      },
    });
    els.passwordResetCompleteStatus.textContent = "Password reset. You can sign in now.";
    els.passwordResetNewPassword.value = "";
    state.passwordResetToken = "";
    const cleanUrl = `${window.location.pathname}${window.location.hash || ""}`;
    window.history.replaceState({}, "", cleanUrl);
  } catch (error) {
    els.passwordResetCompleteStatus.textContent = error.message;
  } finally {
    els.passwordResetCompleteButton.disabled = false;
  }
}

function getAccountRequestLocation() {
  if (!navigator.geolocation) {
    return Promise.resolve(fallbackAccountLocation("geolocation unsupported"));
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          source: "browser",
        });
      },
      () => resolve(fallbackAccountLocation("permission blocked")),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  });
}

function fallbackAccountLocation(reason) {
  return {
    latitude: 0,
    longitude: 0,
    accuracy: null,
    source: "fallback",
    reason,
  };
}

async function handleLogout() {
  await appearanceSaveQueue;
  state.loggedIn = false;
  stopSessionKeepAlive();
  stopScreenWatchLoop();
  stopHttpRealtime();
  leaveVoice();
  closeSocket();
  stopShare({ silent: true });
  await api("/api/logout", { method: "POST" }).catch(() => {});
  state.csrfToken = "";
  showLogin("", { automaticPasskey: false });
}

async function loadState() {
  const data = await api("/api/state?fast=1");
  state.user = data.user;
  state.csrfToken = data.csrfToken || state.csrfToken || "";
  state.settings = data.settings;
  receiveFeatureReleases(data.featureReleases);
  state.uploadConfig = data.uploadConfig || state.uploadConfig;
  if (data.rtcConfig && Array.isArray(data.rtcConfig.iceServers)) {
    rtcConfig = data.rtcConfig;
  }
  state.rtcStatus = data.rtcStatus || state.rtcStatus;
  state.rooms = data.rooms || [];
  if (!isModerator()) {
    const year = window.ConnectifiGrades.gradeYear(state.user.grade);
    const gradeRoom = state.rooms.find((room) => room.classGrade === year);
    const previousRoom = state.rooms.find((room) => room.id === state.selectedRoomId);
    if (gradeRoom && (!previousRoom || previousRoom.id === "main" || /^(6|7|8|9|10|11|12)[ABC]$/.test(previousRoom.classGrade || ""))) state.selectedRoomId = gradeRoom.id;
  }
  state.messages = data.messages || [];
  state.secretMessages = data.secretMessages || [];
  state.secretDms = data.secretDms || [];
  state.dms = data.dms || [];
  state.dmGroups = data.dmGroups || [];
  state.files = data.files || [];
  state.stickers = data.stickers || [];
  state.innerDocs = data.innerDocs || [];
  if (!state.selectedInnerDocId && state.innerDocs.length) state.selectedInnerDocId = state.innerDocs[0].id;
  state.accountRequests = data.accountRequests || [];
  state.vpn = data.vpn || {};
  state.locations = data.locations || [];
  state.users = data.users || [];
  state.people = data.people || [];
  state.friendCandidates = [];
  state.friendCandidatesLoaded = false;
  state.backups = data.backups || [];
  state.profiles = data.profiles || {};
  state.friends = data.friends || { friends: [], incoming: [], outgoing: [] };
  state.invites = data.invites || [];
  state.reports = data.reports || [];
  state.readReceipts = data.readReceipts || {};
  state.moderationLogs = data.moderationLogs || [];
  state.logs = data.logs || [];
  state.liveIpTracking = data.liveIpTracking || [];
  state.dev = data.dev || null;
  state.presence = data.presence || [];
  state.voiceRooms = data.voiceRooms || [];
  state.bots = data.bots || [];
  state.plugins = data.plugins || [];
  state.automod = data.automod || {};
  state.announcements = data.announcements || [];
  state.emailStatus = data.emailStatus || null;
  state.store = data.store || { items: [], orders: [] };
  state.aiRequests = data.aiRequests || [];
  state.aiConfigured = Boolean(data.aiConfigured);
  state.loggedIn = true;
  window.ConnectifiGradesAdmin?.updateBanner();
  window.refreshQuestionnaires?.(true);
  state.lastReportAlertCount = activeReports().length;
  state.activeView = viewFromPath() || "dashboard";
  applyProfileTheme();
  restorePendingSends();
  applyCustomizations();

  showApp();
  showView(state.activeView, { updateHistory: false });
  renderShell();
  window.requestAnimationFrame(() => renderAll());
  maybeAlertReportThreshold(0, activeReports().length);
  connectSocket();
  startScreenWatchLoop();
  flushPendingSends();
  joinInviteFromUrl();
  shareLinkFromUrl();
}

async function hydrateAdminState() {
  if ((!hasBuiltInControlAccess() && !canViewAuditLogs()) || state.adminStateLoaded || state.adminStateHydrating) return;
  state.adminStateHydrating = true;
  try {
    const data = await api("/api/state");
    state.accountRequests = data.accountRequests || [];
    state.backups = data.backups || [];
    state.reports = data.reports || [];
    state.moderationLogs = data.moderationLogs || [];
    state.logs = data.logs || [];
    state.dev = data.dev || null;
    state.bots = data.bots || [];
    state.plugins = data.plugins || [];
    state.automod = data.automod || {};
    state.aiRequests = data.aiRequests || [];
    state.aiConfigured = Boolean(data.aiConfigured);
    state.aiSecurityFlagsLoaded = false;
    state.emailStatus = data.emailStatus || null;
    state.adminStateLoaded = true;
    renderAll();
  } finally {
    state.adminStateHydrating = false;
  }
}

function showLogin(message = "", options = {}) {
  state.loggedIn = false;
  clearTimeout(featureReleaseTimer);
  state.featureReleases = {};
  window.ConnectifiPersonalNotes?.signOut();
  window.ConnectifiForums?.signOut();
  window.ConnectifiAcademics?.clear();
  els.profileThemePhotoStatus.textContent = "";
  state.appearanceDraft = null;
  ++stickerLibraryRequest;
  state.stickers = [];
  for (const target of ["message", "dm"]) {
    if (els[`${target}StickerPublic`]) els[`${target}StickerPublic`].value = "private";
    if (els[`${target}StickerPanel`]) els[`${target}StickerPanel`].open = false;
    els[`${target}StickerList`]?.replaceChildren();
  }
  stopSessionKeepAlive();
  stopScreenWatchLoop();
  applyProfileTheme("system");
  els.loginView.classList.remove("hidden");
  closeSignupChoice();
  if (!options.keepPasswordReset) hidePasswordResetPanels();
  els.appView.classList.add("hidden");
  els.loginError.textContent = globalThis.ConnectifiGoogleLogin?.error() || message;
  setConnection("Signed out");
  void window.ConnectifiPasskeys?.offerLogin({ automatic: options.automaticPasskey === true });
  if (!options.keepPasswordReset) setTimeout(() => els.loginUsername.focus(), 0);
}

function showApp(options = {}) {
  void window.ConnectifiPasskeys?.stopAutofill();
  els.loginView.classList.add("hidden");
  els.appView.classList.remove("hidden");
  els.appView.classList.toggle("app-loading", Boolean(options.loading));
}

function showView(viewName, options = {}) {
  if (profileUpdateGateActive() && !["profile", "dashboard"].includes(viewName)) {
    notify("Update grade, class, phone, and email first.");
    viewName = "profile";
  }
  if (["docs", "googleWorkspace", "googleDocs", "googleSlides", "googleSheets"].includes(viewName)) viewName = "files";
  if (!viewRoutes[viewName]) viewName = "dashboard";
  if (viewName === "domain" && !isOwner()) viewName = "dashboard";
  if (viewName === "admin" && !hasAdminPanelAccess()) viewName = "dashboard";
  if (viewName === "featureReleases" && !isPermanentAdmin()) viewName = "dashboard";
  if (viewName === "moderator" && !isModerator()) viewName = "dashboard";
  if (viewName === "hmd" && !isDev()) viewName = "dashboard";
  if (viewName === "secret" && !secretMessagingEnabled()) viewName = "dashboard";
  if (["admin", "hmd"].includes(viewName) || (viewName === "moderator" && canViewAuditLogs())) hydrateAdminState().catch(() => {});
  const feature = viewFeature(viewName);
  if (feature && viewName !== "profile" && !featureAvailable(feature)) {
    notify(lockMessage(feature) || `${featureLabel(feature)} is not available for this account`);
    viewName = "dashboard";
  }
  state.activeView = viewName;
  if (viewName === 'chess') renderGames();
  if (viewName === "featureReleases") {
    loadFeatureReleaseFields();
    renderFeatureReleaseList();
  }
  if (viewName === "notes") void window.ConnectifiPersonalNotes?.load();
  if (viewName === "academics" || viewName === "feedback") void window.ConnectifiAcademics?.refresh();
  if (viewName === "forums") void window.ConnectifiForums?.open();
  if (viewName === "friends") loadFriendCandidates({ silent: true });
  if (viewName === "voice" && state.user) renderVoice();
  saveUiState();
  if (options.updateHistory !== false) updateRoute(viewName);
  document.querySelectorAll(".nav-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === viewName);
  });
  syncNavigationGroups(viewName);
  document.querySelectorAll(".view").forEach((view) => {
    view.classList.toggle("active", view.id === `${viewName}View`);
  });
  if (viewName === "docs" && window.matchMedia("(max-width: 720px)").matches) {
    window.setTimeout(() => {
      if (els.innerDocPage) els.innerDocPage.scrollIntoView({ block: "nearest" });
    }, 0);
  }
  if (window.matchMedia("(max-width: 920px)").matches) closeSidebar();
}

function setupNavigationGroups() {
  document.querySelectorAll(".nav-group-toggle").forEach((toggle) => {
    const group = toggle.closest(".nav-group");
    const submenu = group && group.querySelector(".nav-submenu");
    if (!group || !submenu) return;
    const key = `connectifi.nav-group.${group.dataset.navGroup || ""}`;
    const saved = window.localStorage.getItem(key);
    const expanded = saved === "open";
    group.classList.toggle("is-open", expanded);
    submenu.hidden = !expanded;
    toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    toggle.addEventListener("click", () => {
      const next = !group.classList.contains("is-open");
      group.classList.toggle("is-open", next);
      submenu.hidden = !next;
      toggle.setAttribute("aria-expanded", next ? "true" : "false");
      window.localStorage.setItem(key, next ? "open" : "closed");
    });
  });
  syncNavigationGroups(state.activeView);
}

function syncNavigationGroups(activeView) {
  document.querySelectorAll(".nav-group").forEach((group) => {
    const containsActiveView = Boolean(group.querySelector(`.nav-button[data-view="${activeView}"]`));
    group.classList.toggle("contains-active-view", containsActiveView);
    if (!containsActiveView) return;
    const submenu = group.querySelector(".nav-submenu");
    const toggle = group.querySelector(".nav-group-toggle");
    if (!submenu || !toggle) return;
    group.classList.add("is-open");
    submenu.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
  });
}

async function sendMessage(event) {
  event.preventDefault();
  const text = els.messageInput.value.trim();
  const file = els.messageAttachment.files[0];
  if (!text && !file) return;

  try {
    els.sendMessageButton.disabled = true;
    const attachment = file ? await uploadChatAttachment(file) : null;
    queueOutgoingMessage({
      kind: "message",
      text,
      attachment,
      roomId: state.selectedRoomId || "main",
      parentId: state.replyToMessage ? state.replyToMessage.id : "",
    });
    els.messageInput.value = "";
    els.messageInput.placeholder = "Write a message";
    els.messageAttachment.value = "";
    state.replyToMessage = null;
    focusWithoutJump(els.messageInput);
  } catch (error) {
    notify(error.message);
  } finally {
    updateControls();
  }
}

async function sendSecretMessage(event) {
  event.preventDefault();
  if (!secretMessagingEnabled()) return notify("Secret messaging is not enabled for this account");
  const text = els.secretMessageInput.value.trim();
  const file = els.secretMessageAttachment.files[0];
  if (!text && !file) return;

  try {
    els.sendSecretMessageButton.disabled = true;
    const attachment = file ? await uploadChatAttachment(file) : null;
    const data = await api("/api/secret-messages", {
      method: "POST",
      json: { text, attachment },
    });
    addSecretMessage(data.message);
    els.secretMessageInput.value = "";
    els.secretMessageAttachment.value = "";
    focusWithoutJump(els.secretMessageInput);
  } catch (error) {
    notify(error.message);
  } finally {
    updateControls();
  }
}

async function sendDm(event) {
  event.preventDefault();
  const text = els.dmInput.value.trim();
  const target = els.dmPeerSelect.value;
  const file = els.dmAttachment.files[0];
  if (!target) return notify("Choose an account or group");
  if (!text && !file) return;

  try {
    els.sendDmButton.disabled = true;
    const attachment = file ? await uploadChatAttachment(file) : null;
    const groupId = target.startsWith("group:") ? target.slice(6) : "";
    queueOutgoingMessage({
      kind: "dm",
      to: groupId ? "" : target,
      groupId,
      text,
      attachment,
      secret: Boolean(els.dmSecret && els.dmSecret.checked),
    });
    els.dmInput.value = "";
    els.dmAttachment.value = "";
    if (els.dmSecret) els.dmSecret.checked = false;
    state.replyToDm = null;
    focusWithoutJump(els.dmInput);
  } catch (error) {
    notify(error.message);
  } finally {
    updateControls();
  }
}

async function sendSelfie(target) {
  const isDm = target === "dm";
  const input = isDm ? els.dmSelfieInput : els.messageSelfieInput;
  const file = input.files && input.files[0];
  if (!file) return;
  try {
    const attachment = await uploadChatAttachment(file);
    if (isDm) {
      const selected = els.dmPeerSelect.value;
      if (!selected) return notify("Choose an account or group");
      const groupId = selected.startsWith("group:") ? selected.slice(6) : "";
      await api("/api/dms", { method: "POST", json: { to: groupId ? "" : selected, groupId, text: "Selfie", attachment } });
    } else {
      await api("/api/messages", { method: "POST", json: { text: "Selfie", attachment, roomId: state.selectedRoomId || "main" } });
    }
    notify("Selfie sent");
  } catch (error) {
    notify(error.message);
  } finally {
    input.value = "";
    updateControls();
  }
}

async function importStickersFromInput(input, target = "message") {
  const files = Array.from(input.files || []);
  if (!files.length) return;
  const publicImport = stickerImportPublic(target);
  const identity = `${state.user?.username}:${state.csrfToken}`;
  try {
    const imageFiles = await collectStickerImportFiles(files);
    if (!imageFiles.length) {
      input.value = "";
      return notify("Choose WebP, PNG, GIF, JPG, or a ZIP sticker pack");
    }
    notify(`Importing ${imageFiles.length} sticker${imageFiles.length === 1 ? "" : "s"}`);
    const uploaded = [];
    for (const file of imageFiles.slice(0, 80)) {
      if (identity !== `${state.user?.username}:${state.csrfToken}`) throw new Error("The signed-in account changed");
      uploaded.push(await uploadOneFile(file, "image", { private: true, releaseRoom: "", releaseAt: "" }));
    }
    if (identity !== `${state.user?.username}:${state.csrfToken}`) return;
    const data = await api("/api/stickers", {
      method: "POST",
      json: {
        fileIds: uploaded.map((file) => file.id),
        visibility: publicImport ? "public" : "private",
      },
    });
    if (identity !== `${state.user?.username}:${state.csrfToken}`) return;
    ++stickerLibraryRequest;
    state.stickers = data.stickers || state.stickers;
    renderStickerPickers();
    notify(`Imported ${data.imported || uploaded.length} sticker${(data.imported || uploaded.length) === 1 ? "" : "s"}`);
  } catch (error) {
    notify(error.message);
  } finally {
    input.value = "";
    updateControls();
  }
}

async function collectStickerImportFiles(files) {
  const stickers = [];
  for (const file of files) {
    if (isStickerImageFile(file)) {
      stickers.push(file);
      continue;
    }
    if (/\.zip$/i.test(file.name || "") || String(file.type || "").toLowerCase().includes("zip")) {
      const extracted = await extractStickerZip(file).catch((error) => {
        notify(error.message || `Could not read ${file.name}`);
        return [];
      });
      stickers.push(...extracted);
    }
    if (stickers.length >= 80) break;
  }
  return stickers.slice(0, 80);
}

function isStickerImageFile(file) {
  return Boolean(file && (/^image\/(webp|png|gif|jpeg|jpg)/i.test(file.type || "") || /\.(webp|png|gif|jpe?g)$/i.test(file.name || "")));
}

async function extractStickerZip(file) {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("ZIP sticker import needs a newer browser. You can still select WebP/PNG/GIF stickers directly.");
  }
  const view = new DataView(await file.arrayBuffer());
  const entries = zipStickerEntries(view).slice(0, 80);
  const extracted = [];
  for (const entry of entries) {
    const bytes = await readZipEntry(view, entry);
    const type = stickerMimeType(entry.name);
    extracted.push(new File([bytes], entry.name.split("/").pop() || "sticker.webp", { type }));
  }
  return extracted;
}

function zipStickerEntries(view) {
  const entries = [];
  const decoder = new TextDecoder();
  const maxSearch = Math.max(0, view.byteLength - 66000);
  let eocd = -1;
  for (let offset = view.byteLength - 22; offset >= maxSearch; offset -= 1) {
    if (view.getUint32(offset, true) === 0x06054b50) {
      eocd = offset;
      break;
    }
  }
  if (eocd === -1) throw new Error("Could not read this ZIP sticker pack");
  const count = view.getUint16(eocd + 10, true);
  let offset = view.getUint32(eocd + 16, true);
  for (let index = 0; index < count && offset < view.byteLength; index += 1) {
    if (view.getUint32(offset, true) !== 0x02014b50) break;
    const method = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const uncompressedSize = view.getUint32(offset + 24, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localOffset = view.getUint32(offset + 42, true);
    const nameBytes = new Uint8Array(view.buffer, view.byteOffset + offset + 46, nameLength);
    const name = decoder.decode(nameBytes).replace(/\\/g, "/");
    if (isStickerZipName(name) && uncompressedSize <= 8 * 1024 * 1024 && [0, 8].includes(method)) {
      entries.push({ name, method, compressedSize, uncompressedSize, localOffset });
    }
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

function isStickerZipName(name) {
  const clean = String(name || "").toLowerCase();
  return !clean.endsWith("/") && /\.(webp|png|gif|jpe?g)$/.test(clean) && !clean.includes("__macosx/");
}

async function readZipEntry(view, entry) {
  const local = entry.localOffset;
  if (view.getUint32(local, true) !== 0x04034b50) throw new Error(`Could not read ${entry.name}`);
  const nameLength = view.getUint16(local + 26, true);
  const extraLength = view.getUint16(local + 28, true);
  const dataOffset = local + 30 + nameLength + extraLength;
  const compressed = new Uint8Array(view.buffer, view.byteOffset + dataOffset, entry.compressedSize);
  if (entry.method === 0) return compressed;
  const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function stickerMimeType(name) {
  const clean = String(name || "").toLowerCase();
  if (clean.endsWith(".webp")) return "image/webp";
  if (clean.endsWith(".png")) return "image/png";
  if (clean.endsWith(".gif")) return "image/gif";
  return "image/jpeg";
}

async function sendSticker(sticker, target) {
  if (!sticker || !sticker.attachment) return;
  try {
    const attachment = { ...sticker.attachment, sticker: true };
    if (target === "dm") {
      const selected = els.dmPeerSelect.value;
      if (!selected) return notify("Choose an account or group");
      const groupId = selected.startsWith("group:") ? selected.slice(6) : "";
      const data = await api("/api/dms", {
        method: "POST",
        json: { to: groupId ? "" : selected, groupId, text: "", attachment, secret: Boolean(els.dmSecret && els.dmSecret.checked) },
      });
      addDm(data.dm);
      renderDms();
    } else {
      const data = await api("/api/messages", {
        method: "POST",
        json: { roomId: state.selectedRoomId || "main", text: "", attachment },
      });
      addMessage(data.message);
      renderMessages();
    }
  } catch (error) {
    notify(error.message);
  }
}

function renderStickerPickers() {
  renderStickerPicker(els.messageStickerList, "message");
  renderStickerPicker(els.dmStickerList, "dm");
}

function stickerImportPublic(target) {
  return els[`${target}StickerPublic`]?.value === "public";
}

let stickerLibraryRequest = 0;
async function refreshStickerLibrary() {
  const request = ++stickerLibraryRequest, identity = `${state.user?.username}:${state.csrfToken}`;
  try {
    const data = await api("/api/stickers");
    if (request !== stickerLibraryRequest || identity !== `${state.user?.username}:${state.csrfToken}`) return;
    state.stickers = data.stickers || [];
    renderStickerPickers();
  } catch (error) { if (identity === `${state.user?.username}:${state.csrfToken}`) notify(error.message); }
}

async function updateLibrarySticker(sticker, visibility) {
  const identity = `${state.user?.username}:${state.csrfToken}`;
  ++stickerLibraryRequest;
  try {
    const data = await api(`/api/stickers/${encodeURIComponent(sticker.id)}`, visibility ? { method: "PATCH", json: { visibility } } : { method: "DELETE" });
    if (identity !== `${state.user?.username}:${state.csrfToken}`) return;
    state.stickers = data.stickers || [];
    renderStickerPickers();
    notify(visibility ? `Sticker is now ${visibility}` : "Removed from your library. Sent messages stay visible.");
  } catch (error) { if (identity === `${state.user?.username}:${state.csrfToken}`) { notify(error.message); renderStickerPickers(); } }
}

function renderStickerPicker(container, target) {
  if (!container) return;
  container.replaceChildren();
  const query = String(state.stickerSearch[target] || "").trim().toLowerCase();
  const scope = els[`${target}StickerScope`]?.value || "all";
  const stickers = state.stickers.filter((sticker) => {
    if (scope === "mine" && sticker.owner !== state.user?.username) return false;
    if (scope === "public" && !sticker.public) return false;
    if (!query) return true;
    return [
      sticker.name,
      sticker.owner,
      sticker.visibility,
      sticker.public ? "public" : "private",
    ].some((value) => String(value || "").toLowerCase().includes(query));
  });
  if (!state.stickers.length) {
    container.append(emptyBlock("Import WebP, PNG, GIF, or JPG stickers"));
    return;
  }
  if (!stickers.length) {
    container.append(emptyBlock("No stickers match that search"));
    return;
  }
  stickers.slice(0, 120).forEach((sticker) => {
    const card = document.createElement("div");
    card.className = "sticker-library-card";
    const button = document.createElement("button");
    button.className = "sticker-button";
    button.type = "button";
    button.title = `${sticker.name || "Sticker"} - ${sticker.public ? "public" : "private"}`;
    const img = document.createElement("img");
    img.alt = sticker.name || "Sticker";
    img.loading = "lazy";
    img.src = sticker.attachment && sticker.attachment.url ? sticker.attachment.url : "";
    const label = document.createElement("small");
    label.textContent = sticker.name || (sticker.public ? "Public sticker" : "Private sticker");
    button.append(img);
    button.append(label);
    button.addEventListener("click", () => sendSticker(sticker, target));
    card.append(button);
    if (sticker.owner === state.user?.username) {
      const visibility = document.createElement("select");
      visibility.setAttribute("aria-label", `Visibility of ${sticker.name || "sticker"}`);
      visibility.append(optionElement("private", "Private"), optionElement("public", "Public"));
      visibility.value = sticker.public ? "public" : "private";
      visibility.addEventListener("change", () => { visibility.disabled = true; void updateLibrarySticker(sticker, visibility.value); });
      const remove = document.createElement("button");
      remove.type = "button"; remove.className = "sticker-library-remove"; remove.textContent = "Remove";
      remove.setAttribute("aria-label", `Remove ${sticker.name || "sticker"} from your library`);
      remove.addEventListener("click", () => { remove.disabled = true; void updateLibrarySticker(sticker); });
      card.append(visibility, remove);
    } else {
      const owner = document.createElement("small"); owner.textContent = `By ${sticker.owner}`; card.append(owner);
    }
    container.append(card);
  });
  if (stickers.length > 120) container.append(emptyBlock("Search to narrow down more stickers"));
}

async function createDmGroup(event) {
  event.preventDefault();
  const participants = Array.from(els.dmGroupMembers.querySelectorAll("input[type='checkbox']:checked")).map((input) => input.value);
  if (participants.length < 2) return notify("Choose at least two other people");
  try {
    els.createDmGroupButton.disabled = true;
    const data = await api("/api/dm-groups", {
      method: "POST",
      json: {
        name: els.dmGroupName.value.trim(),
        participants,
      },
    });
    state.dmGroups = data.dmGroups || state.dmGroups;
    state.selectedDmUser = data.group ? `group:${data.group.id}` : state.selectedDmUser;
    els.dmGroupForm.reset();
    els.dmGroupMembers.querySelectorAll("input[type='checkbox']").forEach((input) => {
      input.checked = false;
    });
    renderDms();
    notify("Group DM created");
  } catch (error) {
    notify(error.message);
  } finally {
    els.createDmGroupButton.disabled = false;
    updateControls();
  }
}

async function deleteCurrentDmGroup() {
  const group = selectedDmGroup();
  if (!group) return notify("Choose a group DM first");
  const canDelete = isOwner() || group.createdBy === state.user.username;
  if (!canDelete) return notify("Only the creator or an admin can delete this group");
  if (!window.confirm(`Delete group DM "${group.name}" and its messages?`)) return;
  try {
    const data = await api(`/api/dm-groups/${encodeURIComponent(group.id)}`, { method: "DELETE" });
    state.dmGroups = data.dmGroups || state.dmGroups.filter((entry) => entry.id !== group.id);
    state.dms = state.dms.filter((dm) => dm.groupId !== group.id);
    state.selectedDmUser = "";
    renderDms();
    renderAdminDms();
    notify("Group DM deleted");
  } catch (error) {
    notify(error.message);
  }
}

async function shareLinkToFriends(event) {
  if (event) event.preventDefault();
  const url = normalizeExternalUrl(els.shareLinkUrl ? els.shareLinkUrl.value : "");
  const target = els.shareLinkTarget ? els.shareLinkTarget.value : "";
  const title = String(els.shareLinkTitle ? els.shareLinkTitle.value : "").trim().slice(0, 120);
  const type = String(els.shareLinkType ? els.shareLinkType.value : "link").trim().toLowerCase();
  if (!url) return notify("Paste a valid http or https link");
  if (!target) return notify("Choose an accepted friend, friend group, or room");
  if (!shareTargetPeople().some((person) => person.value === target)) return notify("You can only share to accepted friends, friend groups, or rooms you can access");
  const groupId = target.startsWith("group:") ? target.slice(6) : "";
  const roomId = target.startsWith("room:") ? target.slice(5) : "";
  const label = shareTypeLabel(type);
  const text = `${label}: ${title || url}\n${url}`;
  try {
    if (els.shareLinkButton) els.shareLinkButton.disabled = true;
    if (roomId) {
      const data = await api("/api/messages", { method: "POST", json: { roomId, text } });
      state.messages = [...state.messages.filter((entry) => entry.id !== data.message.id), data.message];
      state.selectedRoomId = roomId;
      renderRooms();
      renderMessages();
    } else {
      const dm = await api("/api/dms", {
        method: "POST",
        json: {
          to: groupId ? "" : target,
          groupId,
          text,
        },
      });
      state.dms = [...state.dms.filter((entry) => entry.id !== dm.dm.id), dm.dm];
      state.selectedDmUser = target;
    }
    if (els.shareLinkUrl) els.shareLinkUrl.value = "";
    if (els.shareLinkTitle) els.shareLinkTitle.value = "";
    renderDms();
    notify(roomId ? "Shared to room" : "Shared to friends");
  } catch (error) {
    notify(error.message);
  } finally {
    if (els.shareLinkButton) els.shareLinkButton.disabled = false;
  }
}

function fillShareLink(url, title = "", type = "link") {
  if (els.shareLinkUrl) els.shareLinkUrl.value = normalizeExternalUrl(url);
  if (els.shareLinkTitle) els.shareLinkTitle.value = title;
  if (els.shareLinkType) els.shareLinkType.value = type;
  showView("dms");
  renderShareTargets();
  if (els.shareLinkTitle) els.shareLinkTitle.focus();
  notify("Choose a friend or group to share this");
}

function shareAdminBrowserLink() {
  const url = normalizeAdminBrowserUrl((els.adminBrowserUrl && els.adminBrowserUrl.value) || "");
  if (!url) return notify("Open or enter a browser link first");
  fillShareLink(url, "Browser link", "link");
}

function openPublicBrowser(event) {
  if (event) event.preventDefault();
  const url = normalizePublicBrowserUrl(els.publicBrowserUrl ? els.publicBrowserUrl.value : "");
  if (!url) return notify("Enter a search or website link");
  if (els.publicBrowserUrl) els.publicBrowserUrl.value = url;
  if (els.publicBrowserFrame) els.publicBrowserFrame.src = `/api/browser/frame?public=1&url=${encodeURIComponent(url)}`;
  if (els.publicBrowserStatus) els.publicBrowserStatus.textContent = "Previewing through Inner. If the site looks broken, press Full tab to open the real site.";
}

function openPublicBrowserFullTab() {
  const url = normalizePublicBrowserUrl((els.publicBrowserUrl && els.publicBrowserUrl.value) || (els.publicBrowserFrame && els.publicBrowserFrame.src) || "");
  if (!url) return notify("Open or enter a website first");
  window.open(url, "_blank", "noopener");
  if (els.publicBrowserStatus) els.publicBrowserStatus.textContent = "Opened the real site in a full tab. Use this for Google, login pages, videos, and blocked frames.";
}

function sharePublicBrowserLink() {
  const url = normalizePublicBrowserUrl((els.publicBrowserUrl && els.publicBrowserUrl.value) || (els.publicBrowserFrame && els.publicBrowserFrame.src) || "");
  if (!url) return notify("Open or enter a website first");
  fillShareLink(url, "Browser link", "link");
}

async function sendPublicBrowserLink() {
  const url = normalizePublicBrowserUrl((els.publicBrowserUrl && els.publicBrowserUrl.value) || "");
  const target = els.publicBrowserShareTarget ? els.publicBrowserShareTarget.value : "";
  const title = String((els.publicBrowserShareTitle && els.publicBrowserShareTitle.value) || "Browser link").trim().slice(0, 120);
  const type = String((els.publicBrowserShareType && els.publicBrowserShareType.value) || "link").trim().toLowerCase();
  if (!url) return notify("Open or enter a website first");
  if (!target) return notify("Choose an accepted friend, group, or room");
  if (els.shareLinkUrl) els.shareLinkUrl.value = url;
  if (els.shareLinkTitle) els.shareLinkTitle.value = title;
  if (els.shareLinkType) els.shareLinkType.value = type;
  if (els.shareLinkTarget) els.shareLinkTarget.value = target;
  await shareLinkToFriends();
  if (els.publicBrowserShareTitle) els.publicBrowserShareTitle.value = "";
}

function normalizePublicBrowserUrl(rawUrl) {
  const value = String(rawUrl || "").trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return normalizeExternalUrl(value);
  if (/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(value)) return normalizeExternalUrl(`https://${value}`);
  return `https://www.google.com/search?q=${encodeURIComponent(value)}`;
}

async function saveBrowserPolicy(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Admin access required");
  try {
    const data = await api("/api/settings", {
      method: "POST",
      json: {
        ...serverSettingsPayload(),
        browserPolicy: {
          allowOnly: Boolean(els.browserAllowOnly && els.browserAllowOnly.checked),
          allowedSites: splitDomainList(els.browserAllowedSites ? els.browserAllowedSites.value : ""),
          blockedSites: splitDomainList(els.browserBlockedSites ? els.browserBlockedSites.value : ""),
        },
      },
    });
    state.settings = data.settings || state.settings;
    renderBrowserPolicy();
    notify("Browser rules saved");
  } catch (error) {
    notify(error.message);
  }
}

function renderBrowserPolicy() {
  if (!els.browserPolicyForm) return;
  const policy = state.settings.browserPolicy || {};
  if (els.browserAllowOnly) els.browserAllowOnly.checked = Boolean(policy.allowOnly);
  setInputIfNotFocused(els.browserAllowedSites, Array.isArray(policy.allowedSites) ? policy.allowedSites.join("\n") : "");
  setInputIfNotFocused(els.browserBlockedSites, Array.isArray(policy.blockedSites) ? policy.blockedSites.join("\n") : "");
}

function splitDomainList(value) {
  return String(value || "")
    .split(/[\n,]+/)
    .map((entry) => entry.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, ""))
    .filter(Boolean)
    .slice(0, 200);
}

let filesUploadController = null;

async function runFilesUpload(upload) {
  if (filesUploadController) return;
  const controller = new AbortController();
  filesUploadController = controller;
  els.pauseUploadButton.classList.remove("hidden");
  els.pauseUploadButton.disabled = false;
  updateControls();
  try {
    await upload(controller.signal);
  } finally {
    filesUploadController = null;
    els.pauseUploadButton.classList.add("hidden");
    els.pauseUploadButton.disabled = true;
    updateControls();
  }
}

async function uploadFile(event) {
  event.preventDefault();
  const files = Array.from(els.fileInput.files || []);
  if (!files.length) return notify("Choose a file first");

  await runFilesUpload(async (signal) => {
    try {
      state.uploadQueue = files.map((file) => ({ name: file.name, progress: "Queued" }));
      renderUploadQueue();
      for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        state.uploadQueue[index].progress = "Uploading";
        els.uploadStatus.textContent = `Uploading ${file.name}`;
        renderUploadQueue();
        await uploadOneFile(file, els.fileCategory.value, { private: els.privateUpload.checked, signal });
        state.uploadQueue[index].progress = "Done";
        renderUploadQueue();
      }
      els.fileInput.value = "";
      updateFilePickerSummary();
      els.uploadStatus.textContent = files.length === 1 ? "File uploaded." : "Files uploaded.";
    } catch (error) {
      els.uploadStatus.textContent = error.message;
    } finally {
      const queue = state.uploadQueue;
      setTimeout(() => {
        if (state.uploadQueue !== queue) return;
        state.uploadQueue = [];
        renderUploadQueue();
      }, 1200);
    }
  });
}

async function uploadChatAttachment(file) {
  if (!file.type.startsWith("image/") && !file.type.startsWith("video/") && !file.type.startsWith("audio/")) {
    throw new Error("Chat attachments must be photos, videos, or audio");
  }
  return uploadOneFile(file, file.type.startsWith("image/") ? "image" : file.type.startsWith("audio/") ? "audio" : "video", { private: false });
}

async function uploadOneFile(file, category, options = {}) {
  return window.uploadResumableFile(file, category, {
    releaseRoom: els.fileReleaseRoom ? els.fileReleaseRoom.value : "",
    releaseAt: releaseAtHeaderValue(),
    ...options,
  });
}

async function uploadOneFileDirectCloudinary(file, category, options = {}) {
  if (state.uploadConfig.maxBytes && file.size > state.uploadConfig.maxBytes) {
    throw new Error(`File is larger than ${state.uploadConfig.maxLabel || formatBytes(state.uploadConfig.maxBytes)}`);
  }
  const sign = await api("/api/uploads/direct-cloudinary/sign", {
    method: "POST",
    json: {
      originalName: file.name,
      mimeType: file.type || "application/octet-stream",
      category: category || "document",
      private: Boolean(options.private),
      size: file.size,
    },
  });
  const form = new FormData();
  Object.entries(sign.fields || {}).forEach(([key, value]) => form.append(key, value));
  form.append("file", file, file.name);
  const cloudinaryResponse = await uploadToCloudinaryWithProgress(sign.uploadUrl, form, file.name);
  const complete = await api("/api/uploads/direct-cloudinary/complete", {
    method: "POST",
    json: {
      draft: sign.draft,
      cloudinary: cloudinaryResponse,
    },
  });
  return complete.file;
}

function uploadToCloudinaryWithProgress(url, form, fileName) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) {
        els.uploadStatus.textContent = `Uploading ${fileName} to Cloudinary`;
        return;
      }
      const percent = Math.max(1, Math.min(99, Math.round((event.loaded / event.total) * 100)));
      els.uploadStatus.textContent = `Uploading ${fileName} to Cloudinary ${percent}%`;
      const item = state.uploadQueue.find((entry) => entry.name === fileName);
      if (item) {
        item.progress = `${percent}%`;
        renderUploadQueue();
      }
    };
    xhr.onerror = () => reject(new Error("Upload connection failed before Cloudinary answered. Try a smaller file or check Cloudinary plan limits."));
    xhr.onload = () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText || "{}");
      } catch (error) {
        data = {};
      }
      if (xhr.status < 200 || xhr.status >= 300) {
        const message = data.error && data.error.message
          ? data.error.message
          : `Cloudinary rejected the upload (${xhr.status})`;
        reject(new Error(message));
        return;
      }
      resolve(data);
    };
    xhr.send(form);
  });
}

function updateFilePickerSummary() {
  if (!els.filePickerSummary) return;
  const files = Array.from(els.fileInput.files || []);
  if (!files.length) {
    els.filePickerSummary.textContent = "No files selected";
  } else if (files.length === 1) {
    els.filePickerSummary.textContent = files[0].name;
  } else {
    els.filePickerSummary.textContent = `${files.length} files selected`;
  }
}

function renderUploadQueue() {
  if (!els.uploadQueue) return;
  els.uploadQueue.replaceChildren();
  state.uploadQueue.forEach((item) => {
    els.uploadQueue.append(adminCard(item.name, item.progress, []));
  });
}

function handleFileDrop(event) {
  event.preventDefault();
  if (!event.dataTransfer || !event.dataTransfer.files.length) return;
  els.fileInput.files = event.dataTransfer.files;
  updateFilePickerSummary();
  renderUploadQueue();
}

async function saveServer(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Admin access required");
  try {
    els.saveServerButton.disabled = true;
    const data = await api("/api/settings", {
      method: "POST",
      json: serverSettingsPayload({ serverEnabled: els.serverEnabled.checked }),
    });
    state.settings = data.settings;
    renderAll();
    notify("Server settings saved");
  } catch (error) {
    notify(error.message);
  } finally {
    els.saveServerButton.disabled = false;
  }
}

async function saveOwnerFailsafeCode(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Owner admin access required");
  const currentPassword = els.ownerFailsafeCurrentPassword.value;
  const recoveryCode = els.ownerFailsafeRecoveryCode.value;
  try {
    els.saveOwnerFailsafeCodeButton.disabled = true;
    const data = await api("/api/owner-failsafe/recovery-code", {
      method: "POST",
      json: { currentPassword, recoveryCode },
    });
    state.settings.ownerFailsafe = data.ownerFailsafe;
    els.ownerFailsafeCurrentPassword.value = "";
    els.ownerFailsafeRecoveryCode.value = "";
    renderServer();
    notify("Owner recovery code saved");
  } catch (error) {
    notify(error.message);
  } finally {
    els.saveOwnerFailsafeCodeButton.disabled = false;
  }
}

async function unlockOwnerFailsafe(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Owner admin access required");
  try {
    els.unlockOwnerFailsafeButton.disabled = true;
    const data = await api("/api/owner-failsafe/unlock", {
      method: "POST",
      json: { recoveryCode: els.ownerFailsafeUnlockCode.value },
    });
    state.settings = data.settings;
    els.ownerFailsafeUnlockCode.value = "";
    renderAll();
    notify("Owner recovery lock cleared. Server is active.");
  } catch (error) {
    notify(error.message);
  } finally {
    els.unlockOwnerFailsafeButton.disabled = false;
  }
}

async function submitOwnerCheckin(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Owner admin access required");
  try {
    els.submitOwnerCheckinButton.disabled = true;
    const data = await api("/api/owner-checkin/respond", {
      method: "POST",
      json: { code: els.ownerCheckinCode.value },
    });
    state.settings = data.settings;
    els.ownerCheckinCode.value = "";
    renderAll();
    notify("Owner check-in recorded");
  } catch (error) {
    if (error.data && error.data.settings) {
      state.settings = error.data.settings;
      els.ownerCheckinCode.value = "";
      renderAll();
    }
    notify(error.message);
  } finally {
    els.submitOwnerCheckinButton.disabled = false;
  }
}

async function saveOwnerCheckinSchedule(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Owner admin access required");
  try {
    els.saveOwnerCheckinScheduleButton.disabled = true;
    const data = await api("/api/owner-checkin/schedule", {
      method: "POST",
      json: { scheduleTime: els.ownerCheckinTime.value },
    });
    state.settings = data.settings;
    renderAll();
    notify("Owner check-in delivery time saved");
  } catch (error) {
    notify(error.message);
  } finally {
    els.saveOwnerCheckinScheduleButton.disabled = false;
  }
}

async function sendTestOwnerCheckin() {
  if (!isOwner()) return notify("Owner admin access required");
  try {
    els.testOwnerCheckinButton.disabled = true;
    const data = await api("/api/owner-checkin/test", { method: "POST", json: {} });
    state.settings = data.settings;
    renderAll();
    notify("Test check-in sent. A code can now be entered.");
  } catch (error) {
    notify(error.message);
  } finally {
    els.testOwnerCheckinButton.disabled = false;
  }
}

async function triggerProfileUpdateNow() {
  if (!isOwner()) return notify("Admin access required");
  try {
    els.triggerProfileUpdateButton.disabled = true;
    if (els.requireProfileUpdate) els.requireProfileUpdate.checked = true;
    const data = await api("/api/settings", {
      method: "POST",
      json: serverSettingsPayload({ requireProfileUpdate: true, triggerProfileUpdate: true }),
    });
    state.settings = data.settings;
    renderAll();
    notify("Profile update required for users");
  } catch (error) {
    notify(error.message);
  } finally {
    els.triggerProfileUpdateButton.disabled = false;
  }
}

async function clearProfileUpdateTrigger() {
  if (!isOwner()) return notify("Admin access required");
  try {
    els.clearProfileUpdateButton.disabled = true;
    if (els.requireProfileUpdate) els.requireProfileUpdate.checked = false;
    const data = await api("/api/settings", {
      method: "POST",
      json: serverSettingsPayload({ requireProfileUpdate: false, clearProfileUpdate: true }),
    });
    state.settings = data.settings;
    renderAll();
    notify("Profile update trigger cleared");
  } catch (error) {
    notify(error.message);
  } finally {
    els.clearProfileUpdateButton.disabled = false;
  }
}

function serverSettingsPayload(extra = {}) {
  return {
    roomName: els.roomNameInput.value.trim(),
    serverEnabled: els.serverEnabled.checked,
    signupMode: els.signupMode.value,
    requireContact: els.requireContact.checked,
    acceptedEmailDomains: splitUserList(els.acceptedEmailDomains ? els.acceptedEmailDomains.value : ""),
    adminContactEmail: els.adminContactEmail ? els.adminContactEmail.value.trim() : "",
    passwordResetEnabled: els.passwordResetEnabled ? els.passwordResetEnabled.checked : true,
    requireProfileUpdate: Boolean(els.requireProfileUpdate && els.requireProfileUpdate.checked),
    reportEmails: els.reportEmails.value.split(",").map((entry) => entry.trim()).filter(Boolean),
    strikeEmails: splitEmailList(els.strikeEmails ? els.strikeEmails.value : ""),
    emailRoutes: {
      reports: splitEmailList(els.emailReports ? els.emailReports.value : ""),
      accountRequests: splitEmailList(els.emailAccounts ? els.emailAccounts.value : ""),
      signups: splitEmailList(els.emailAccounts ? els.emailAccounts.value : ""),
      accountApprovals: splitEmailList(els.emailAccounts ? els.emailAccounts.value : ""),
      accountCreated: splitEmailList(els.emailAccounts ? els.emailAccounts.value : ""),
      announcements: splitEmailList(els.emailAnnouncements ? els.emailAnnouncements.value : ""),
      loginFailures: splitEmailList(els.emailLoginFailures ? els.emailLoginFailures.value : ""),
      general: splitEmailList(els.emailGeneral ? els.emailGeneral.value : ""),
    },
    emailContacts: {
      noreply: cleanEmailInput(els.emailContactNoreply ? els.emailContactNoreply.value : ""),
      reports: cleanEmailInput(els.emailContactReports ? els.emailContactReports.value : ""),
      security: cleanEmailInput(els.emailContactSecurity ? els.emailContactSecurity.value : ""),
      support: cleanEmailInput(els.emailContactSupport ? els.emailContactSupport.value : ""),
      admin: cleanEmailInput(els.emailContactAdmin ? els.emailContactAdmin.value : ""),
    },
    moderationSettings: {
      ...(state.settings.moderationSettings || {}),
      logAccessUsers: splitUserList(els.moderatorLogAccessUsers ? els.moderatorLogAccessUsers.value : ""),
    },
    reportRetentionDays: Math.max(1, Math.min(3650, Number(els.reportRetentionDays ? els.reportRetentionDays.value : state.settings.reportRetentionDays || 30))),
    chessUrl: normalizeExternalUrl(els.chessUrlInput ? els.chessUrlInput.value : ""),
    gameLinks: parseGameLinksInput(els.gameLinksInput ? els.gameLinksInput.value : ""),
    persistentLogin: {
      defaultEnabled: Boolean(els.persistentDefaultEnabled && els.persistentDefaultEnabled.checked),
      grades: splitUserList(els.persistentGrades ? els.persistentGrades.value : ""),
      roles: splitUserList(els.persistentRoles ? els.persistentRoles.value : ""),
      rooms: splitUserList(els.persistentRooms ? els.persistentRooms.value : ""),
    },
    ...extra,
  };
}

function splitEmailList(value) {
  return String(value || "")
    .split(/[\n,;]/)
    .map((entry) => entry.trim())
    .filter((entry) => entry.includes("@"))
    .slice(0, 10);
}

function cleanEmailInput(value) {
  const email = String(value || "").trim();
  return email.includes("@") ? email : "";
}

function parseGameLinksInput(value) {
  return String(value || "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split("|");
      const allowedPart = parts.length > 2 ? parts.pop() : "";
      const rawUrl = parts.length > 1 ? parts.pop() : line;
      const url = normalizeExternalUrl(rawUrl);
      const name = (parts.join("|").trim() || hostLabel(url) || "Game").slice(0, 80);
      const allowedUsers = splitUserList(allowedPart).filter((entry) => entry.toLowerCase() !== "everyone");
      return { name, url, allowedUsers };
    })
    .filter((entry) => entry.url)
    .slice(0, 24);
}

function gameLinksInputValue(links) {
  return (Array.isArray(links) ? links : [])
    .map((entry) => {
      const allowed = Array.isArray(entry.allowedUsers) && entry.allowedUsers.length ? ` | ${entry.allowedUsers.join(", ")}` : " | everyone";
      return `${entry.name || hostLabel(entry.url) || "Game"} | ${entry.url || ""}${allowed}`;
    })
    .filter((line) => line.includes("http"))
    .join("\n");
}

function hostLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch (error) {
    return "";
  }
}

function releaseAtHeaderValue() {
  if (!els.fileReleaseAt || !els.fileReleaseAt.value) return "";
  const date = new Date(els.fileReleaseAt.value);
  return Number.isFinite(date.getTime()) ? date.toISOString() : "";
}

function optionNode(value, label) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  return option;
}

async function sendTestEmail() {
  if (!isOwner()) return notify("Admin access required");
  try {
    els.testEmailButton.disabled = true;
    els.testEmailButton.textContent = "Sending...";
    await api("/api/settings", {
      method: "POST",
      json: serverSettingsPayload(),
    });
    const route = els.testEmailRoute ? els.testEmailRoute.value : "general";
    const data = await api("/api/email/test", { method: "POST", json: { route } });
    state.emailStatus = data.email || state.emailStatus;
    renderEmailStatus();
    const provider = data.result && data.result.provider ? data.result.provider : "email provider";
    notify(`Test email sent with ${provider}`);
  } catch (error) {
    refreshEmailStatus().catch(() => {});
    notify(error.message || "Test email failed");
  } finally {
    els.testEmailButton.disabled = false;
    els.testEmailButton.textContent = "Send test email";
  }
}

async function saveQuickEdit(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Admin access required");
  try {
    const data = await api("/api/settings", {
      method: "POST",
      json: {
        ...serverSettingsPayload(),
        customizations: {
          appName: els.quickAppName.value,
          connectedLabel: els.quickConnectedLabel.value,
          disconnectedLabel: els.quickDisconnectedLabel.value,
          serverOnLabel: els.quickServerOnLabel.value,
          serverOffLabel: els.quickServerOffLabel.value,
          versionLabel: els.quickVersionLabel.value,
          updateTitle: els.quickUpdateTitle ? els.quickUpdateTitle.value : "",
          updateNote: els.quickUpdateNote ? els.quickUpdateNote.value : "",
          notice: els.quickNotice.value,
          globalTheme: els.quickGlobalTheme ? els.quickGlobalTheme.value : "",
          globalVisualStyle: els.quickGlobalVisualStyle ? els.quickGlobalVisualStyle.value : "",
          accent: els.quickAccent.value,
          density: els.quickDensity.value,
          rounded: els.quickRounded.checked,
          customCss: els.quickCustomCss.value,
        },
      },
    });
    state.settings = data.settings;
    applyCustomizations();
    renderAll();
    notify("Quick edit saved");
  } catch (error) {
    notify(error.message);
  }
}

async function sendAnnouncement(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Admin access required");
  try {
    els.sendAnnouncementButton.disabled = true;
    const data = await api("/api/announcements", {
      method: "POST",
      json: {
        title: els.announcementTitle.value,
        message: els.announcementMessage.value,
        requireAcknowledgement: document.getElementById("announcementAcknowledgement").checked,
        scope: els.announcementScope.value,
        roomId: els.announcementRoom.value,
        recipientUsernames: window.selectedAnnouncementRecipients?.() || [],
      },
    });
    state.announcements = [data.announcement, ...state.announcements.filter((entry) => entry.id !== data.announcement.id)].slice(0, 50);
    els.announcementTitle.value = "";
    els.announcementMessage.value = "";
    document.getElementById("announcementAcknowledgement").checked = false;
    window.clearAnnouncementRecipients?.();
    window.refreshSchool?.(true);
    renderDashboard();
    renderAnnouncements();
    notify("Announcement sent");
  } catch (error) {
    notify(error.message);
  } finally {
    els.sendAnnouncementButton.disabled = false;
  }
}

async function deleteAnnouncement(id) {
  if (!isOwner()) return notify("Admin access required");
  try {
    const data = await api(`/api/announcements/${encodeURIComponent(id)}`, { method: "DELETE" });
    state.announcements = data.announcements || state.announcements.filter((entry) => entry.id !== id);
    renderDashboard();
    renderAnnouncements();
    notify("Announcement deleted");
  } catch (error) {
    notify(error.message);
  }
}

async function setServerPower(enabled, options = {}) {
  if (!isOwner()) return notify("Admin access required");
  const turningOff = !enabled && state.settings.serverEnabled;
  if (turningOff && !options.silentConfirm && !window.confirm("Shutdown the server and kick members out?")) return;

  try {
    const data = await api("/api/settings", {
      method: "POST",
      json: {
        ...serverSettingsPayload({ serverEnabled: enabled }),
        shutdownReason: enabled ? "" : "Admin shutdown",
      },
    });
    state.settings = data.settings;
    renderAll();
    notify(enabled ? "Server restarted" : "Server shutdown active");
  } catch (error) {
    notify(error.message);
  }
}

async function saveServiceScale(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Admin access required");
  const serviceScale = {};
  els.serviceScaleList.querySelectorAll("[data-scale-key]").forEach((input) => {
    serviceScale[input.dataset.scaleKey] = Math.max(25, Math.min(200, Number(input.value || 100)));
  });
  try {
    els.saveServiceScaleButton.disabled = true;
    const data = await api("/api/settings", {
      method: "POST",
      json: {
        ...serverSettingsPayload(),
        serviceScale,
      },
    });
    state.settings = data.settings;
    renderAll();
    notify("Service scaling saved");
  } catch (error) {
    notify(error.message);
  } finally {
    els.saveServiceScaleButton.disabled = false;
  }
}

async function saveVpn(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Admin access required");

  try {
    const data = await api("/api/vpn", {
      method: "POST",
      json: {
        username: els.vpnUsername.value.trim(),
        password: els.vpnPassword.value,
        location: els.vpnLocation.value,
        enabled: els.vpnEnabled.checked,
      },
    });
    state.vpn = data.vpn;
    els.vpnPassword.value = "";
    renderVpn();
    notify("VPN profile saved");
  } catch (error) {
    notify(error.message);
  }
}

async function changePassword(event) {
  event.preventDefault();
  try {
    await api("/api/change-password", {
      method: "POST",
      json: {
        currentPassword: els.currentPassword.value,
        nextPassword: els.nextPassword.value,
      },
    });
    els.currentPassword.value = "";
    els.nextPassword.value = "";
    notify("Password changed");
  } catch (error) {
    notify(error.message);
  }
}

async function resetUserPassword(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Admin access required");

  try {
    const data = await api("/api/users/reset-password", {
      method: "POST",
      json: {
        username: els.resetUser.value,
        nextPassword: els.resetPassword.value,
      },
    });
    state.users = data.users || state.users;
    els.resetPassword.value = "";
    renderUsers();
    notify("Password reset");
  } catch (error) {
    notify(error.message);
  }
}

async function createAccount(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Admin access required");

  try {
    const data = await api("/api/users", {
      method: "POST",
      json: {
        parentEmails: globalThis.ConnectifiStudentContacts?.read(document.getElementById("createAccountForm")) || [],
        username: els.newAccountUsername.value,
        password: els.newAccountPassword.value,
        role: els.newAccountRole.value,
        allowPersistentLogin: els.newAccountPersistent.checked || effectivePersistentDefaultForNewAccount(),
      },
    });
    state.users = data.users || state.users;
    els.newAccountUsername.value = "";
    els.newAccountPassword.value = "";
    els.newAccountRole.value = "member";
    els.newAccountPersistent.checked = effectivePersistentDefaultForNewAccount();
    renderUsers();
    notify("Account created");
  } catch (error) {
    notify(error.message);
  }
}

function renderDelegatedAdminFeatures() {
  if (!els.delegatedAdminFeaturesForm || !isOwner()) return;
  const admins = state.users.filter((account) => account.role === "admin" && !account.owner);
  els.delegatedAdminFeaturesForm.classList.toggle("hidden", !admins.length);
  if (!admins.length) return;
  const selected = els.delegatedAdminUser.value || admins[0].username;
  els.delegatedAdminUser.replaceChildren(...admins.map((account) => {
    const option = document.createElement("option");
    option.value = account.username;
    option.textContent = account.username;
    return option;
  }));
  els.delegatedAdminUser.value = admins.some((account) => account.username === selected) ? selected : admins[0].username;
  const access = (state.settings.delegatedAdminFeatures || {})[els.delegatedAdminUser.value] || [];
  els.delegatedAdminFeaturesForm.querySelectorAll("[data-admin-capability]").forEach((input) => {
    input.checked = access.includes(input.dataset.adminCapability);
  });
}

function renderPromoteExistingAdmin() {
  if (!els.promoteExistingAdminForm || !isOwner()) return;
  const candidates = state.users.filter((account) => !["admin", "admin2"].includes(String(account.username || "").toLowerCase()) && String(account.role || "").toLowerCase() !== "admin");
  els.promoteExistingAdminForm.classList.toggle("hidden", !candidates.length);
  if (!candidates.length) return;
  const selected = els.promoteExistingAdminUser.value;
  els.promoteExistingAdminUser.replaceChildren(...candidates.map((account) => {
    const option = document.createElement("option");
    option.value = account.username;
    option.textContent = `${account.username} (${account.role || "member"})`;
    return option;
  }));
  els.promoteExistingAdminUser.value = candidates.some((account) => account.username === selected) ? selected : candidates[0].username;
  els.promoteExistingAdminButton.disabled = false;
}

async function promoteExistingAdmin(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Owner admin access required");
  const username = els.promoteExistingAdminUser.value;
  if (!username) return notify("Choose an account");
  if (!window.confirm(`Make ${username} a non-owner admin?`)) return;
  try {
    els.promoteExistingAdminButton.disabled = true;
    await updateUser(username, { role: "admin" });
    renderPromoteExistingAdmin();
    renderDelegatedAdminFeatures();
  } finally {
    if (els.promoteExistingAdminButton) els.promoteExistingAdminButton.disabled = false;
  }
}

async function saveDelegatedAdminFeatures(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Owner admin access required");
  try {
    els.saveDelegatedAdminFeaturesButton.disabled = true;
    const data = await api("/api/delegated-admin-features", {
      method: "POST",
      json: {
        username: els.delegatedAdminUser.value,
        features: Array.from(els.delegatedAdminFeaturesForm.querySelectorAll("[data-admin-capability]:checked"))
          .map((input) => input.dataset.adminCapability),
      },
    });
    state.settings = data.settings;
    renderDelegatedAdminFeatures();
    notify("Non-owner admin access saved");
  } catch (error) {
    notify(error.message);
  } finally {
    els.saveDelegatedAdminFeaturesButton.disabled = false;
  }
}

async function saveFeatureLock(event) {
  event.preventDefault();
  if (!isModerator()) return notify("Moderator access required");
  const schedule = currentFeatureScheduleEditor();

  try {
    const data = await api("/api/features/lock", {
      method: "POST",
      json: {
        feature: els.featureName.value,
        minutes: Number(els.featureMinutes.value || 0),
        startAt: els.featureStartAt ? localDateTimeToIso(els.featureStartAt.value) : "",
        endAt: els.featureEndAt ? localDateTimeToIso(els.featureEndAt.value) : "",
        scheduleId: schedule.id,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        days: schedule.days,
        repeats: schedule.repeats,
        roomId: els.featureLockRoom ? els.featureLockRoom.value : "",
        roles: splitUserList(els.featureLockRoles ? els.featureLockRoles.value : "member"),
        reason: els.featureReason.value,
      },
    });
    state.settings = data.settings || state.settings;
    els.featureReason.value = "";
    if (schedule.days.length) resetFeatureScheduleEditor();
    renderAll();
    notify(schedule.days.length ? "Screen-time schedule saved" : Number(els.featureMinutes.value || 0) > 0 ? "Feature locked" : "Feature unlocked");
  } catch (error) {
    notify(error.message);
  }
}

async function saveFeatureExemption() {
  if (!isModerator()) return notify("Moderator access required");
  const grade = els.featureExemptionGrade ? els.featureExemptionGrade.value : "";
  const roomId = els.featureLockRoom ? els.featureLockRoom.value : "";
  if (!grade) return notify("Choose a class");
  if (!roomId) return notify("Choose a room");
  try {
    const data = await api("/api/features/lock", {
      method: "POST",
      json: {
        feature: els.featureName.value,
        roomId,
        exemptionGrade: grade,
        exemptionMinutes: Number(els.featureExemptionMinutes.value || 0),
      },
    });
    state.settings = data.settings || state.settings;
    renderAll();
    notify(`${grade} can use ${featureLabel(els.featureName.value)} temporarily`);
  } catch (error) {
    notify(error.message);
  }
}

async function saveFeatureVisibility(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Hardcoded admin owner access required");
  const feature = els.visibilityFeatureName.value;
  const nextVisibility = {
    ...(state.settings.featureVisibility || {}),
    [feature]: {
      hidden: els.visibilityHidden.checked,
      allowedUsers: splitUserList(els.visibilityAllowedUsers.value),
    },
  };
  try {
    const data = await api("/api/settings", {
      method: "POST",
      json: {
        ...serverSettingsPayload(),
        featureVisibility: nextVisibility,
      },
    });
    state.settings = data.settings || state.settings;
    renderAll();
    notify("Hidden tab rule saved");
  } catch (error) {
    notify(error.message);
  }
}

function releasePending(feature) {
  if (isPermanentAdmin() || !feature) return false;
  const rule = state.featureReleases?.[feature];
  return rule?.mode === "hidden" || (rule?.mode === "scheduled" && Date.parse(rule.releaseAt) > Date.now());
}

function receiveFeatureReleases(rules, redraw = false) {
  state.featureReleases = rules || {};
  clearTimeout(featureReleaseTimer);
  const now = Date.now();
  const next = Math.min(...Object.values(state.featureReleases).map(rule => Date.parse(rule.releaseAt)).filter(time => time > now));
  if (Number.isFinite(next)) {
    featureReleaseTimer = setTimeout(() => {
      if (state.loggedIn) receiveFeatureReleases(state.featureReleases, true);
    }, Math.min(next - now, 2147483647));
  }
  if (!redraw || !state.loggedIn) return;
  renderShell();
  renderGames();
  renderDmCall();
  renderVoice();
  renderScreen();
  if (state.activeView === "files") renderFiles();
  window.ConnectifiStudyNotes?.closeIfUnavailable?.();
  if (state.activeView === "featureReleases") renderFeatureReleaseList();
}

function syncReleaseDateField() {
  const scheduled = els.releaseMode.value === "scheduled";
  els.releaseDateField.hidden = !scheduled;
  els.releaseDateField.classList.toggle("hidden", !scheduled);
  els.releaseDate.disabled = !scheduled;
  els.releaseDate.required = scheduled;
}

function loadFeatureReleaseFields() {
  const rule = state.featureReleases?.[els.releaseFeature.value];
  const date = new Date(rule?.releaseAt || "");
  els.releaseMode.value = rule?.mode === "hidden" || date > new Date() ? rule.mode : "available";
  els.releaseDate.value = Number.isFinite(date.getTime()) && els.releaseMode.value === "scheduled"
    ? new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";
  els.featureReleaseStatus.textContent = "";
  syncReleaseDateField();
}

function renderFeatureReleaseList() {
  const cards = [...els.releaseFeature.options].map(option => {
    const rule = state.featureReleases?.[option.value];
    if (rule?.mode === "hidden") return adminCard(option.textContent, "Hidden", []);
    if (rule && Date.parse(rule.releaseAt) > Date.now()) {
      return adminCard(option.textContent, "Scheduled", [formatDate(rule.releaseAt)]);
    }
    return adminCard(option.textContent, "Available", []);
  });
  els.featureReleaseList.replaceChildren(...cards);
}

async function saveFeatureRelease(event) {
  event.preventDefault();
  if (!isPermanentAdmin()) return;
  const feature = els.releaseFeature.value;
  const mode = els.releaseMode.value;
  const date = new Date(els.releaseDate.value);
  if (mode === "scheduled" && !(date > new Date())) {
    els.featureReleaseStatus.textContent = "Choose a future release time.";
    return;
  }
  const username = state.user.username;
  els.saveFeatureRelease.disabled = true;
  try {
    const data = await api("/api/admin/feature-releases", {
      method: "POST", json: { feature, mode, releaseAt: mode === "scheduled" ? date.toISOString() : "" },
    });
    if (state.loggedIn && state.user.username === username) {
      receiveFeatureReleases(data.releases, true);
      els.featureReleaseStatus.textContent = "Feature release saved.";
    }
  } catch (error) {
    if (state.loggedIn && state.user.username === username) els.featureReleaseStatus.textContent = error.message;
  } finally {
    els.saveFeatureRelease.disabled = false;
  }
}

async function saveSecretMessaging(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Hardcoded admin owner access required");
  try {
    const data = await api("/api/settings", {
      method: "POST",
      json: {
        ...serverSettingsPayload(),
        secretMessaging: {
          allowedUsers: splitUserList(els.secretMessagingUsers ? els.secretMessagingUsers.value : ""),
        },
      },
    });
    state.settings = data.settings || state.settings;
    renderAll();
    notify("Secret messaging access saved");
  } catch (error) {
    notify(error.message);
  }
}

async function savePaywall(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Hardcoded admin owner access required");
  const feature = els.paywallFeatureName.value;
  const nextPaywalls = {
    ...(state.settings.paywalls || {}),
    [feature]: {
      enabled: els.paywallEnabled.checked,
      itemId: els.paywallItemId.value,
      message: els.paywallMessage.value,
    },
  };
  try {
    const data = await api("/api/settings", {
      method: "POST",
      json: {
        ...serverSettingsPayload(),
        paywalls: nextPaywalls,
      },
    });
    state.settings = data.settings || state.settings;
    renderAll();
    notify("Paywall saved");
  } catch (error) {
    notify(error.message);
  }
}

async function createRoom(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Admin access required");

  try {
    const data = await api("/api/rooms", {
      method: "POST",
      json: {
        name: els.newRoomName.value,
        icon: els.newRoomIcon.value,
        category: els.newRoomCategory.value,
        password: els.newRoomPassword.value,
        theme: els.newRoomTheme.value,
        private: els.newRoomPrivate.checked,
        inviteOnly: els.newRoomInviteOnly.checked,
      },
    });
    state.rooms = data.rooms || [...state.rooms, data.room].filter(Boolean);
    state.selectedRoomId = data.room ? data.room.id : state.selectedRoomId;
    els.newRoomName.value = "";
    els.newRoomIcon.value = "";
    els.newRoomCategory.value = "";
    els.newRoomPassword.value = "";
    els.newRoomPrivate.checked = false;
    els.newRoomInviteOnly.checked = false;
    renderRooms();
    renderMessages();
    renderRoomManager();
    notify("Room created");
  } catch (error) {
    notify(error.message);
  }
}

async function createRoomInvite(roomId, roomName) {
  if (!isOwner()) return notify("Admin access required");
  const expires = window.prompt(`Invite expiry in minutes for ${roomName || "this room"}? Use 0 for no expiry.`, "1440");
  if (expires === null) return;
  const maxUses = window.prompt("Max uses? Use 0 for unlimited.", "0");
  if (maxUses === null) return;
  const customCode = arguments[2] && arguments[2].custom
    ? window.prompt("Custom invite code? Use letters, numbers, dash, or underscore. Leave blank for random.", "")
    : "";
  if (customCode === null) return;
  try {
    const data = await api("/api/rooms/invites", {
      method: "POST",
      json: {
        roomId,
        expiresMinutes: Math.max(0, Number(expires || 0)),
        maxUses: Math.max(0, Number(maxUses || 0)),
        code: customCode || "",
      },
    });
    const invite = data.invite;
    state.invites = data.invites || state.invites;
    const url = `${location.origin}/?invite=${encodeURIComponent(invite.code)}`;
    await copyText(`${url}\nInvite code: ${invite.code}`);
    notify(`Invite copied for ${invite.roomName || roomName}`);
  } catch (error) {
    notify(error.message);
  }
}

async function joinInvite(event) {
  event.preventDefault();
  await joinInviteCode(els.inviteCodeInput.value);
}

async function joinInviteCode(rawCode, options = {}) {
  const code = String(rawCode || "").trim();
  if (!code) return notify("Paste an invite code first");
  try {
    els.joinInviteButton.disabled = true;
    const data = await api("/api/rooms/join", { method: "POST", json: { code } });
    state.rooms = data.rooms || state.rooms;
    state.selectedRoomId = data.room ? data.room.id : state.selectedRoomId;
    els.inviteCodeInput.value = "";
    renderRooms();
    renderRoomManager();
    renderMessages();
    showView("messages");
    if (!options.silent) notify(`Joined ${data.room ? data.room.name : "room"}`);
  } catch (error) {
    notify(error.message);
  } finally {
    els.joinInviteButton.disabled = false;
  }
}

function joinInviteFromUrl() {
  if (state.inviteAutoJoined) return;
  const params = new URLSearchParams(location.search);
  const invite = params.get("invite");
  if (!invite) return;
  state.inviteAutoJoined = true;
  params.delete("invite");
  const nextSearch = params.toString();
  history.replaceState({}, "", `${location.pathname}${nextSearch ? `?${nextSearch}` : ""}${location.hash || ""}`);
  joinInviteCode(invite, { silent: true });
}

function shareLinkFromUrl() {
  const params = new URLSearchParams(location.search);
  const rawUrl = params.get("shareUrl");
  if (!rawUrl) return;
  const url = normalizeExternalUrl(rawUrl);
  if (!url) return;
  const title = String(params.get("shareTitle") || "Shared link").slice(0, 120);
  const type = String(params.get("shareType") || "link").slice(0, 30);
  params.delete("shareUrl");
  params.delete("shareTitle");
  params.delete("shareType");
  const nextSearch = params.toString();
  history.replaceState({}, "", `${location.pathname}${nextSearch ? `?${nextSearch}` : ""}${location.hash || ""}`);
  fillShareLink(url, title, type);
}

async function createStoreItem(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Admin access required");
  try {
    const data = await api("/api/store/items", {
      method: "POST",
      json: {
        name: els.storeItemName.value,
        description: els.storeItemDescription.value,
        priceCents: Math.round(Number(els.storeItemPrice.value || 0) * 100),
        currency: els.storeItemCurrency.value,
        paymentLink: els.storeItemPaymentLink.value,
      },
    });
    state.store = data.store || state.store;
    els.storeItemName.value = "";
    els.storeItemPrice.value = "";
    els.storeItemPaymentLink.value = "";
    els.storeItemDescription.value = "";
    renderStore();
    renderAdminStore();
    notify("Paid item created");
  } catch (error) {
    notify(error.message);
  }
}

async function askAi(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Admin access required");
  try {
    els.askAiButton.disabled = true;
    const data = await api("/api/ai/suggest", {
      method: "POST",
      json: { prompt: els.aiPrompt.value },
    });
    state.aiRequests = data.aiRequests || state.aiRequests;
    els.aiPrompt.value = "";
    renderAiRequests();
    notify(data.request && data.request.configured ? "AI answered" : "AI request saved");
  } catch (error) {
    notify(error.message);
  } finally {
    els.askAiButton.disabled = false;
  }
}

async function saveAiKey(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Admin access required");
  try {
    const data = await api("/api/ai/key", {
      method: "POST",
      json: {
        apiKey: els.aiApiKey.value,
        baseUrl: els.aiBaseUrl ? els.aiBaseUrl.value : "",
        model: els.aiModel ? els.aiModel.value : "",
      },
    });
    state.aiConfigured = Boolean(data.aiConfigured);
    state.aiSecurityFlagsLoaded = false;
    els.aiApiKey.value = "";
    if (els.aiBaseUrl) els.aiBaseUrl.value = "";
    if (els.aiModel) els.aiModel.value = "";
    renderAiRequests();
    loadAiSecurityFlags(true).catch(() => {});
    notify("AI key saved");
  } catch (error) {
    notify(error.message);
  }
}

async function clearAiKey() {
  if (!isOwner()) return notify("Admin access required");
  try {
    const data = await api("/api/ai/key", {
      method: "POST",
      json: { mode: "clear" },
    });
    state.aiConfigured = Boolean(data.aiConfigured);
    els.aiApiKey.value = "";
    if (els.aiBaseUrl) els.aiBaseUrl.value = "";
    if (els.aiModel) els.aiModel.value = "";
    renderAiRequests();
    notify("Saved AI key cleared");
  } catch (error) {
    notify(error.message);
  }
}

async function saveDevConfig(event) {
  event.preventDefault();
  if (!isDev()) return notify("HMD/dev access required");
  try {
    const data = await api("/api/dev/config", {
      method: "POST",
      json: {
        emergencyMode: els.devEmergencyMode.checked,
        metricsEnabled: els.devMetricsEnabled.checked,
        theme: els.devTheme.value,
      },
    });
    state.dev = { ...(state.dev || {}), devConfig: data.devConfig };
    renderHmd();
    notify("HMD settings saved");
  } catch (error) {
    notify(error.message);
  }
}

async function createBot(event) {
  event.preventDefault();
  if (!isDev()) return notify("HMD/dev access required");
  try {
    const data = await api("/api/dev/bots", {
      method: "POST",
      json: {
        name: els.botName.value,
        description: els.botDescription.value,
        enabled: els.botEnabled.checked,
      },
    });
    state.bots = data.bots || [];
    els.botName.value = "";
    els.botDescription.value = "";
    renderHmd();
  } catch (error) {
    notify(error.message);
  }
}

async function createPlugin(event) {
  event.preventDefault();
  if (!isDev()) return notify("HMD/dev access required");
  try {
    const data = await api("/api/dev/plugins", {
      method: "POST",
      json: {
        name: els.pluginName.value,
        hook: els.pluginHook.value,
        notes: els.pluginNotes.value,
        enabled: els.pluginEnabled.checked,
      },
    });
    state.plugins = data.plugins || [];
    els.pluginName.value = "";
    els.pluginHook.value = "";
    els.pluginNotes.value = "";
    renderHmd();
  } catch (error) {
    notify(error.message);
  }
}

async function saveAutomod(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Moderator access required");
  try {
    const words = els.automodWords.value.split(/\n|,/).map((word) => word.trim()).filter(Boolean);
    const data = await api("/api/automod", {
      method: "POST",
      json: {
        enabled: els.automodEnabled.checked,
        spamWindowSeconds: Number(els.automodWindow.value || 8),
        maxMessagesPerWindow: Number(els.automodMax.value || 6),
        mutedWords: words,
      },
    });
    state.automod = data.automod || {};
    renderHmd();
    notify("Automod saved");
  } catch (error) {
    notify(error.message);
  }
}

async function saveAdminAutomod(event) {
  event.preventDefault();
  if (!isOwner()) return notify("Admin access required");
  const words = els.adminAutomodWords.value.split(/\n|,/).map((word) => word.trim()).filter(Boolean);
  try {
    const data = await api("/api/automod", {
      method: "POST",
      json: {
        enabled: els.adminAutomodEnabled.checked,
        spamWindowSeconds: Number(els.adminAutomodWindow.value || 8),
        maxMessagesPerWindow: Number(els.adminAutomodMax.value || 6),
        mutedWords: words,
      },
    });
    state.automod = data.automod || {};
    renderAdminAutomod();
    renderHmd();
    notify("AI moderator saved");
  } catch (error) {
    notify(error.message);
  }
}

function normalizeAdminBrowserUrl(rawUrl) {
  return normalizeExternalUrl(rawUrl);
}

function normalizeExternalUrl(rawUrl) {
  const value = String(rawUrl || "").trim();
  if (!value) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    if (!["http:", "https:"].includes(url.protocol)) return "";
    return url.toString();
  } catch (error) {
    return "";
  }
}

function currentChessUrl() {
  return normalizeExternalUrl((state.settings && state.settings.chessUrl) || (els.chessUrlInput && els.chessUrlInput.value) || "https://chessverse.co.in/");
}

function gameLinks() {
  const links = Array.isArray(state.settings.gameLinks) ? state.settings.gameLinks : [];
  const normalized = links
    .map((entry) => ({
      name: String(entry && entry.name || "").trim().slice(0, 80),
      url: normalizeExternalUrl(entry && entry.url),
      allowedUsers: Array.isArray(entry && entry.allowedUsers) ? entry.allowedUsers.map((name) => String(name || "").toLowerCase()).filter(Boolean) : [],
    }))
    .filter((entry) => {
      if (!entry.name || !entry.url) return false;
      if (isOwner() || !entry.allowedUsers.length) return true;
      return state.user && entry.allowedUsers.includes(String(state.user.username || "").toLowerCase());
    });
  const chess = { name: "ChessVerse", url: currentChessUrl() || "https://chessverse.co.in/", allowedUsers: [] };
  const merged = [chess, ...normalized];
  const seen = new Set();
  return merged.filter((entry) => {
    const key = entry.url.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 24);
}

function selectedGameLink() {
  const links = gameLinks();
  return links.find((entry) => entry.url === state.selectedGameUrl) || links[0] || { name: "ChessVerse", url: "https://chessverse.co.in/" };
}

function openSelectedGameInFrame(url = selectedGameLink().url) {
  const target = normalizeExternalUrl(url);
  if (!target) return notify("Choose a valid game link");
  state.selectedGameUrl = target;
  if (els.gameStatus) els.gameStatus.textContent = `Loading ${selectedGameLink().name || "game"} inside Connectifi. If it stays blank, use Open full tab.`;
  if (els.chessFrame) {
    els.chessFrame.src = "about:blank";
    window.setTimeout(() => {
      els.chessFrame.src = target;
    }, 0);
  }
  renderGames();
  notify("Game opened");
}

function renderGames() {
  els.recallLauncher.classList.toggle("hidden", releasePending("recall"));
  if (!els.gameLauncherList) return;
  const links = gameLinks();
  if (!state.selectedGameUrl || !links.some((entry) => entry.url === state.selectedGameUrl)) {
    state.selectedGameUrl = links[0] ? links[0].url : "";
  }
  const selected = selectedGameLink();
  els.gameLauncherList.replaceChildren();
  links.forEach((game) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `game-link-button${game.url === state.selectedGameUrl ? " active" : ""}`;
    button.textContent = game.name;
    button.addEventListener("click", () => openSelectedGameInFrame(game.url));
    els.gameLauncherList.append(button);
  });
  if (state.activeView === 'chess' && els.chessFrame && selected.url && normalizeExternalUrl(els.chessFrame.src) !== selected.url) {
    els.chessFrame.src = selected.url;
  }
  if (els.gameStatus) {
    els.gameStatus.textContent = `Made by Dev Shah. Selected: ${selected.name || "Game"}. Use Open full tab if the site blocks embedded loading.`;
  }
}

function openAdminBrowser(event) {
  event.preventDefault();
  const url = normalizeAdminBrowserUrl(els.adminBrowserUrl.value);
  if (!url) return notify("Enter a valid http or https URL");
  els.adminBrowserFrame.src = `/api/browser/frame?url=${encodeURIComponent(url)}`;
  if (els.adminBrowserStatus) {
    els.adminBrowserStatus.textContent = "Opening through the Inner browser fallback. Login-heavy sites may still need Open full tab.";
  }
  notify("Trying embedded admin browser");
}

function openAdminBrowserNewTab() {
  const url = normalizeAdminBrowserUrl(els.adminBrowserUrl.value || els.adminBrowserFrame.src);
  if (!url) return notify("Enter a valid http or https URL");
  window.open(url, "_blank", "noopener");
  if (els.adminBrowserStatus) {
    els.adminBrowserStatus.textContent = "Opened in a full tab. This is required for sites that block embedded browsers.";
  }
}

async function createBackup() {
  if (!isOwner()) return notify("Admin access required");

  try {
    const data = await api("/api/backups", { method: "POST" });
    state.backups = data.backups || state.backups;
    renderBackups();
    notify("Backup created");
  } catch (error) {
    notify(error.message);
  }
}

async function wipeLogs() {
  if (!isOwner()) return notify("Admin access required");
  if (!window.confirm("Wipe system and moderation logs? This cannot be undone.")) return;
  const confirm = window.prompt("Type WIPE to clear logs") || "";
  try {
    const data = await api("/api/logs/wipe", {
      method: "POST",
      json: { confirm },
    });
    state.logs = data.logs || [];
    state.moderationLogs = data.moderationLogs || [];
    renderReports();
    renderLogs();
    notify("Logs wiped");
  } catch (error) {
    notify(error.message);
  }
}

async function wipeUtility(kind) {
  if (!isOwner()) return notify("Admin access required");
  const label = kind === "uploads" ? "uploaded files" : kind === "rooms" ? "rooms" : "reports";
  if (!window.confirm(`Clear ${label}? This cannot be undone.`)) return;
  const confirm = window.prompt("Type WIPE to continue") || "";
  try {
    const data = await api(`/api/wipe/${kind}`, {
      method: "POST",
      json: { confirm },
    });
    if (kind === "reports") {
      state.reports = data.reports || [];
      renderReports();
    } else if (kind === "uploads") {
      state.files = data.files || [];
      renderFiles();
      renderShell();
    } else if (kind === "rooms") {
      state.rooms = data.rooms || state.rooms;
      state.selectedRoomId = "main";
      renderRooms();
      renderMessages();
    }
    notify(`${label} cleared`);
  } catch (error) {
    notify(error.message);
  }
}

async function installApp() {
  if (!state.installPrompt) {
    if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) {
      return notify("Inner is already installed");
    }
    return notify("Use the browser menu to install Inner. Browser install works best on localhost or HTTPS.");
  }
  state.installPrompt.prompt();
  await state.installPrompt.userChoice.catch(() => {});
  state.installPrompt = null;
  els.installButton.textContent = "Install app";
}

async function handleNotifications() {
  if (!("Notification" in window)) {
    return notify("This browser does not support system alerts. In-app popups still work.");
  }
  if (!window.isSecureContext) {
    return notify("System alerts need localhost or HTTPS. In-app popups still work on this link.");
  }
  if (Notification.permission === "denied") {
    return notify("Alerts are blocked in browser settings");
  }
  if (Notification.permission !== "granted") {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return notify("Alerts were not enabled");
  }

  state.notificationsEnabled = !state.notificationsEnabled;
  setStoredFlag("innerNotifications", state.notificationsEnabled);
  updateNotificationButton();
  notify(state.notificationsEnabled ? "Alerts enabled" : "Alerts disabled");
}

function connectSocket(options = {}) {
  if (!window.location.host) {
    setConnection("Not live");
    return;
  }
  if (!("WebSocket" in window)) {
    state.wsLastCloseReason = "This browser does not support WebSockets.";
    setConnection("Not live");
    return;
  }
  const readyState = socketReadyState(state.ws);
  if (!options.force && readyState === 1) return;
  if (!options.force && readyState === 0 && Date.now() - (state.wsConnectingSince || Date.now()) < 6500) return;
  closeSocket();
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
  state.ws = ws;
  state.wsConnectingSince = Date.now();

  ws.addEventListener("open", () => {
    stopHttpRealtime();
    const wasReconnect = state.wsEverConnected;
    state.wsEverConnected = true;
    state.lastLiveAt = Date.now();
    state.wsConnectingSince = 0;
    state.wsLastCloseCode = 0;
    state.wsLastCloseReason = "";
    state.reconnectDelay = 1600;
    clearTimeout(state.wsStatusTimer);
    state.wsStatusTimer = null;
    setConnection("Live");
    scheduleSocketRefresh();
    startSessionKeepAlive();
    startScreenWatchLoop();
    sendWs({ type: "client:network", network: browserNetworkInfo() });
    flushWsOutbox();
    recoverRealtimeState(wasReconnect).catch(() => {});
    clearInterval(state.wsPingTimer);
    state.wsPingTimer = setInterval(() => {
      if (state.ws === ws && socketReadyState(ws) === 1) {
        ws.send(JSON.stringify({ type: "ping", at: Date.now() }));
      }
    }, 15000);
  });
  ws.addEventListener("close", (event) => {
    if (state.ws !== ws) return;
    state.wsLastCloseCode = event.code || 0;
    state.wsLastCloseReason = event.reason || "";
    state.wsConnectingSince = 0;
    clearInterval(state.wsPingTimer);
    state.wsPingTimer = null;
    if (state.loggedIn) {
      clearTimeout(state.reconnectTimer);
      setConnection("Live");
      scheduleConnectionDowngrade();
      startHttpRealtimeFallback();
      const reconnectWait = Math.round(state.reconnectDelay * (0.8 + Math.random() * 0.4));
      state.reconnectTimer = setTimeout(connectSocket, reconnectWait);
      state.reconnectDelay = Math.min(15000, Math.round(state.reconnectDelay * 1.5));
    } else {
      setConnection("Signed out");
    }
  });
  ws.addEventListener("error", () => {
    state.wsLastErrorAt = Date.now();
    if (!state.loggedIn) setConnection("Signed out");
    else {
      scheduleConnectionDowngrade();
      startHttpRealtimeFallback();
    }
  });
  ws.addEventListener("message", (event) => {
    // Proxies or a closing connection can occasionally leave a non-JSON frame
    // in transit. Let the normal reconnect path restore live updates instead
    // of showing a noisy toast for each transient frame.
    if (typeof event.data !== "string") return;
    try {
      const message = JSON.parse(event.data);
      if (!message || typeof message !== "object" || Array.isArray(message) || typeof message.type !== "string") return;
      handleSocketMessage(message);
    } catch {
      state.wsLastErrorAt = Date.now();
    }
  });
}

function closeSocket() {
  clearTimeout(state.reconnectTimer);
  state.reconnectTimer = null;
  clearInterval(state.wsPingTimer);
  state.wsPingTimer = null;
  clearTimeout(state.wsRefreshTimer);
  state.wsRefreshTimer = null;
  clearTimeout(state.wsStatusTimer);
  state.wsStatusTimer = null;
  if (state.ws) {
    const ws = state.ws;
    state.ws = null;
    ws.close();
  }
  state.clientId = state.httpRealtimeActive ? state.httpRealtimeClientId : "";
  state.peers.clear();
  state.voicePeers = [];
  state.peerLocations.clear();
  renderPeers();
}

function scheduleConnectionDowngrade() {
  clearTimeout(state.wsStatusTimer);
  const graceMs = state.wsEverConnected
    ? Math.max(0, (state.lastLiveAt || Date.now()) + 20000 - Date.now())
    : 5000;
  state.wsStatusTimer = setTimeout(() => {
    if (!isRealtimeReady()) verifyLiveBeforeDowngrade();
  }, graceMs);
}

async function verifyLiveBeforeDowngrade() {
  if (!state.loggedIn) {
    setConnection("Signed out");
    return;
  }
  try {
    const response = await fetch("/api/session/ping", { credentials: "same-origin", cache: "no-store" });
    if (response.ok) {
      state.lastLiveAt = Date.now();
      if (!isRealtimeReady() && state.loggedIn) {
        startHttpRealtimeFallback();
        connectSocket();
      } else {
        setConnection("Live");
      }
      return;
    }
  } catch {}
  try {
    const response = await fetch("/api/health", { cache: "no-store" });
    if (response.ok) {
      state.lastLiveAt = Date.now();
      if (!isRealtimeReady() && state.loggedIn) {
        startHttpRealtimeFallback();
        connectSocket();
      } else {
        setConnection("Live");
      }
      return;
    }
  } catch {}
  if (!isRealtimeReady()) setConnection("Not live");
}

function scheduleSocketRefresh() {
  clearTimeout(state.wsRefreshTimer);
  state.wsRefreshTimer = setTimeout(() => {
    if (!state.loggedIn) return;
    if (isRealtimeReady()) {
      connectSocket();
    } else {
      scheduleConnectionDowngrade();
      connectSocket();
    }
  }, 4 * 60 * 60 * 1000);
}

function startSessionKeepAlive() {
  clearInterval(state.sessionKeepAliveTimer);
  const pingSession = () => {
    if (!state.loggedIn) return;
    fetch("/api/session/ping", { credentials: "same-origin", cache: "no-store" })
      .then((response) => {
        if (response.ok) {
          state.lastLiveAt = Date.now();
          setConnection("Live");
          if (!isRealtimeReady()) connectSocket();
        }
      })
      .catch(() => {});
  };
  pingSession();
  state.sessionKeepAliveTimer = setInterval(pingSession, 2 * 60 * 1000);
}

function stopSessionKeepAlive() {
  clearInterval(state.sessionKeepAliveTimer);
  state.sessionKeepAliveTimer = null;
}

function handleSocketMessage(message) {
  if (message.type === "feature-releases:update") {
    receiveFeatureReleases(message.releases, true);
    return;
  }
  if (message.type === "hello") {
    state.clientId = message.clientId;
    state.peers = new Map((message.peers || []).map((peer) => [peer.id, peer]));
    state.voicePeers = (message.peers || []).filter((peer) => peer.voiceRoomId);
    state.presence = message.presence || state.presence;
    if (message.rtcConfig && Array.isArray(message.rtcConfig.iceServers)) rtcConfig = message.rtcConfig;
    if (message.rtcStatus) state.rtcStatus = message.rtcStatus;
    requestActiveScreenShares();
    renderPeers();
    renderVoice();
    renderDmCall();
    renderDashboard();
    return;
  }

  if (message.type === "peer:joined") {
    state.peers.set(message.peer.id, message.peer);
    if (message.peer.voiceRoomId) mergeVoicePeers(message.peer.voiceRoomId, [message.peer]);
    renderPeers();
    renderVoice();
    renderDmCall();
    if (state.localStream && canPeerReceiveScreen(message.peer)) makeFreshScreenOffer(message.peer.id, state.screenRoomId || "screen:global");
    else requestActiveScreenShares([message.peer]);
    return;
  }

  if (message.type === "peer:left") {
    state.peers.delete(message.peerId);
    state.voicePeers = state.voicePeers.filter((peer) => peer.id !== message.peerId);
    closePeer(message.peerId);
    closeVoicePeer(message.peerId);
    if (state.remoteFrom === message.peerId) clearRemoteVideo();
    renderPeers();
    renderVoice();
    renderDmCall();
    return;
  }

  if (message.type === "message:new") {
    const incoming = state.user && message.message && message.message.user !== state.user.username;
    addMessage(message.message);
    if (incoming) showIncomingMessageAlert(message.message);
    return;
  }

  if (message.type === "secret-message:new") {
    addSecretMessage(message.message);
    return;
  }

  if (message.type === "message:delete") {
    state.messages = state.messages.filter((entry) => entry.id !== message.id);
    renderShell();
    renderMessages();
    return;
  }

  if (message.type === "message:update") {
    const index = state.messages.findIndex((entry) => entry.id === message.message.id);
    if (index !== -1) state.messages[index] = message.message;
    renderMessages();
    return;
  }

  if (message.type === "room:new") {
    if (!state.rooms.some((room) => room.id === message.room.id)) state.rooms.push(message.room);
    renderRooms();
    return;
  }

  if (message.type === "room:delete") {
    state.rooms = state.rooms.filter((room) => room.id !== message.id);
    state.messages = state.messages.filter((entry) => (entry.roomId || "main") !== message.id);
    if (state.selectedRoomId === message.id) state.selectedRoomId = "main";
    renderRooms();
    renderMessages();
    return;
  }

  if (message.type === "room:wipe") {
    state.messages = state.messages.filter((entry) => (entry.roomId || "main") !== message.id);
    renderShell();
    renderMessages();
    return;
  }

  if (message.type === "rooms:update") {
    const previous = new Set(state.rooms.map(room => room.id));
    state.rooms = message.rooms || state.rooms;
    const current = new Set(state.rooms.map(room => room.id));
    state.messages = state.messages.filter(entry => current.has(entry.roomId || "main"));
    if (!current.has(state.selectedRoomId)) state.selectedRoomId = "main";
    if (state.rooms.some(room => room.academicRoom && !previous.has(room.id))) {
      refreshStateFromServer().catch(() => {});
    }
    renderMessages();
    renderRooms();
    renderRoomManager();
    renderAnnouncements();
    return;
  }

  if (message.type === "class:update") {
    state.user.grade = message.grade;
    state.selectedRoomId = message.roomId || "main";
    state.messages = state.messages.filter((entry) => state.rooms.some((room) => room.id === entry.roomId));
    renderRooms();
    renderMessages();
    refreshStateFromServer().catch(() => {});
    window.refreshQuestionnaires?.(true);
    return;
  }
  if (message.type === "questionnaires:update") {
    window.refreshQuestionnaires?.(true);
    return;
  }

  if (message.type === "school:update") { window.refreshSchool?.(true); return; }

  if (message.type === "dm:new") {
    const incoming = state.user && message.dm && !message.dm.secret && message.dm.from !== state.user.username;
    addDm(message.dm);
    if (incoming) showIncomingDmAlert(message.dm);
    return;
  }

  if (message.type === "dm:update") {
    const index = state.dms.findIndex((entry) => entry.id === message.dm.id);
    if (index !== -1 && !message.dm.secret) state.dms[index] = message.dm;
    if (index !== -1 && message.dm.secret) state.dms.splice(index, 1);
    const secretIndex = state.secretDms.findIndex((entry) => entry.id === message.dm.id);
    if (secretIndex !== -1) state.secretDms[secretIndex] = message.dm;
    renderDms();
    renderAdminDms();
    renderSecretMessages();
    return;
  }

  if (message.type === "dm-groups:update") {
    state.dmGroups = message.dmGroups || [];
    renderDms();
    renderAdminDms();
    return;
  }

  if (message.type === "dm-group:delete") {
    state.dmGroups = state.dmGroups.filter((entry) => entry.id !== message.id);
    state.dms = state.dms.filter((entry) => entry.groupId !== message.id);
    if (state.selectedDmUser === `group:${message.id}`) state.selectedDmUser = "";
    renderDms();
    renderAdminDms();
    return;
  }

  if (message.type === "dm:delete") {
    state.dms = state.dms.filter((entry) => entry.id !== message.id);
    renderDms();
    renderAdminDms();
    return;
  }

  if (message.type === "file:new") {
    addFile(message.file);
    return;
  }

  if (message.type === "file:delete") {
    state.files = state.files.filter((entry) => entry.id !== message.id);
    renderShell();
    renderFiles();
    return;
  }

  if (message.type === "users:update" && isOwner()) {
    state.users = message.users || [];
    state.people = message.users || state.people;
    renderUsers();
    renderDms();
    renderAdminDms();
    return;
  }

  if (message.type === "files:wipe") {
    state.files = [];
    renderShell();
    renderFiles();
    return;
  }

  if (message.type === "profiles:update") {
    state.profiles = message.profiles || state.profiles;
    renderProfile();
    applyProfileTheme();
    renderFriends();
    renderDashboard();
    return;
  }

  if (message.type === "friends:update") {
    state.friends = message.friends || state.friends;
    renderFriends();
    renderDashboard();
    return;
  }

  if (message.type === "presence:update") {
    state.presence = message.presence || [];
    renderDashboard();
    renderPeers();
    return;
  }

  if (message.type === "typing") {
    if (message.active && message.username !== state.user.username) notify(`${message.username} is typing`);
    return;
  }

  if (message.type === "state:update") {
    state.settings = message.settings;
    if (!state.settings.serverEnabled && !isOwner()) {
      leaveVoice();
      stopShare({ silent: true });
      closeSocket();
      showLogin("Server shutdown is active. Admin, HMD, and dev accounts can stay connected.");
      return;
    }
    if (!state.settings.serverEnabled && state.localStream) stopShare();
    applyCustomizations();
    renderAll();
    return;
  }

  if (message.type === "backups:update" && isOwner()) {
    state.backups = message.backups || [];
    renderBackups();
    return;
  }

  if (message.type === "account-requests:update" && isOwner()) {
    state.accountRequests = message.accountRequests || [];
    renderAccountRequests();
    renderHmd();
    return;
  }

  if (message.type === "reports:update" && isModerator()) {
    const previousCount = activeReports().length;
    state.reports = message.reports || [];
    maybeAlertReportThreshold(previousCount, activeReports().length);
    renderReports();
    renderDashboard();
    return;
  }

  if (message.type === "moderation:update" && isOwner()) {
    state.moderationLogs = message.moderationLogs || [];
    renderReports();
    return;
  }

  if (message.type === "logs:update" && isOwner()) {
    state.logs = message.logs || [];
    renderLogs();
    renderAccountDetails();
    return;
  }

  if (message.type === "dev:update" && isDev()) {
    state.dev = { ...(state.dev || {}), devConfig: message.devConfig || {} };
    renderHmd();
    return;
  }

  if (message.type === "bots:update" && isDev()) {
    state.bots = message.bots || [];
    renderHmd();
    return;
  }

  if (message.type === "plugins:update" && isDev()) {
    state.plugins = message.plugins || [];
    renderHmd();
    return;
  }

  if (message.type === "automod:update" && isOwner()) {
    state.automod = message.automod || {};
    renderAdminAutomod();
    renderHmd();
    return;
  }

  if (message.type === "announcements:update") {
    const previousTop = state.announcements[0] && state.announcements[0].id;
    state.announcements = message.announcements || [];
    renderDashboard();
    renderAnnouncements();
    window.refreshSchool?.(true);
    if (state.announcements[0] && state.announcements[0].id !== previousTop) {
      showSystemAlert("Inner announcement", state.announcements[0].title || "New announcement", "inner-announcement", () => showView("dashboard"));
    }
    return;
  }

  if (message.type === "store:update") {
    state.store = message.store || { items: [], orders: [] };
    renderStore();
    renderAdminStore();
    return;
  }

  if (message.type === "ai:update" && isOwner()) {
    state.aiRequests = message.aiRequests || [];
    renderAiRequests();
    return;
  }

  if (message.type === "vpn:update") {
    state.vpn = message.vpn;
    renderVpn();
    return;
  }

  if (message.type === "screen:status") {
    const peer = state.peers.get(message.from) || {
      id: message.from,
      username: message.fromUser,
    };
    peer.sharing = message.sharing;
    peer.screenRoomId = message.roomId || "";
    state.peers.set(message.from, peer);
    if (!message.sharing && state.remoteFrom === message.from) clearRemoteVideo(message.roomId);
    if (message.sharing && isDmCallRoom(message.roomId) && message.from !== state.clientId) {
      showLiveAlert(`${peer.username || "Someone"} is sharing a screen in ${callRoomLabel(message.roomId)}`);
    }
    if (message.sharing && message.from && message.from !== state.clientId) {
      sendWs({ type: "screen:viewer-ready", target: message.from, targetUser: peer.username || message.fromUser || "", roomId: message.roomId || "screen:global" });
      setTimeout(() => sendWs({ type: "screen:viewer-ready", target: message.from, targetUser: peer.username || message.fromUser || "", roomId: message.roomId || "screen:global" }), 800);
    }
    renderPeers();
    renderDmCall();
    return;
  }

  if (message.type === "screen:update") {
    mergeScreenPeers(message.roomId || "screen:global", message.peers || []);
    const peer = state.peers.get(message.from) || {
      id: message.from,
      username: message.fromUser,
    };
    peer.sharing = message.sharing;
    peer.screenRoomId = message.sharing ? message.roomId || "screen:global" : "";
    state.peers.set(message.from, peer);
    if (!message.sharing && state.remoteFrom === message.from) clearRemoteVideo(message.roomId);
    if (state.localStream && state.screenRoomId === (message.roomId || state.screenRoomId)) {
      offerScreenToRoom(state.screenRoomId).catch(() => {});
    } else {
      requestActiveScreenShares(message.peers || undefined);
    }
    renderPeers();
    renderScreen();
    renderDmCall();
    return;
  }

  if (message.type === "screen:viewer-ready") {
    if (state.localStream && message.from && message.from !== state.clientId) {
      makeFreshScreenOffer(message.from, message.roomId || state.screenRoomId || "screen:global").catch(() => {});
    }
    return;
  }

  if (message.type === "voice:update") {
    mergeVoicePeers(message.roomId || state.voiceRoomId || "lobby", message.peers || []);
    if (message.leftPeerId) closeVoicePeer(message.leftPeerId);
    syncVoicePeers(message.joinedPeerId).catch((error) => notify(error.message || "Call sync failed"));
    renderVoice();
    renderDmCall();
    return;
  }

  if (message.type === "voice:rooms") {
    state.voiceRooms = message.voiceRooms || state.voiceRooms;
    renderVoice();
    return;
  }

  if (message.type === "read-receipts:update") {
    state.readReceipts = { ...(state.readReceipts || {}), ...(message.receipts || {}) };
    renderMessages();
    renderDms();
    renderAdminReadReceipts();
    return;
  }

  if (message.type === "voice:signal") {
    handleVoiceSignal(message.from, message.signal, message.roomId).catch((error) => notify(error.message || "Voice signal failed"));
    return;
  }

  if (message.type === "signal" || message.type === "screen:signal") {
    handleSignal(message.from, message.fromUser, message.signal, message.roomId).catch((error) => {
      notify(error.message || "Screen share signal failed");
    });
    return;
  }

  if (message.type === "call:invite") {
    handleCallInvite(message);
    return;
  }

  if (message.type === "soundboard:play") {
    if (message.from !== state.clientId) {
      playSoundboard(message.sound, { broadcast: false });
      showLiveAlert(`${message.fromUser || "Someone"} played ${message.sound || "a sound"}`, { title: "Soundboard" });
    }
    return;
  }

  if (message.type === "screen:request") {
    answerScreenRequest(message.from, message.fromUser);
    return;
  }

  if (message.type === "location:request") {
    answerLocationRequest(message.from, message.fromUser);
    return;
  }

  if (message.type === "location:share") {
    const peer = state.peers.get(message.from) || { id: message.from, username: message.fromUser || "Peer" };
    peer.location = message.location;
    state.peers.set(message.from, peer);
    if (message.location) state.peerLocations.set(message.from, message.location);
    renderPeers();
    notify(`${peer.username} shared location`);
    return;
  }

  if (message.type === "error") {
    notify(message.error);
    return;
  }

  if (message.type === "server:shutdown") {
    leaveVoice();
    stopShare({ silent: true });
    closeSocket();
    showLogin(message.error || "Server shutdown is active.");
  }
}

async function startShare(options = {}) {
  if (!state.settings.serverEnabled && !isOwner()) return notify("Server room is off");
  if (!featureAvailable("screen")) return notify(lockMessage("screen"));
  if (!window.isSecureContext) return notify("Screen sharing needs HTTPS or localhost.");
  if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
    return notify("Screen sharing is not available in this browser");
  }

  try {
    // Display capture must be requested while the share click is still active.
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    if (!(await ensureRealtimeReady("screen sharing"))) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    await refreshRtcConfig();
    if (!stream.getVideoTracks().some((track) => track.readyState === "live")) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    if (state.localStream) stopShare({ silent: true });
    const roomId = options.roomId || "screen:global";
    state.screenRoomId = roomId;
    state.localStream = stream;
    state.screenShareWarningShown = false;
    state.screenConnectionState = "Starting secure connection";
    els.localVideo.srcObject = stream;
    playMedia(els.localVideo);
    stream.getTracks().forEach((track) => {
      track.addEventListener("ended", () => stopShare());
    });
    sendWs({ type: "screen:join", roomId });
    if (!(await sendRealtimeNow({ type: "screen:status", sharing: true, roomId }, "screen sharing"))) {
      stopShare({ silent: true });
      return notify("Live connection is not ready");
    }
    startScreenOfferLoop();
    const offered = await offerScreenToRoom(roomId);
    state.screenConnectionState = offered ? "Connecting to viewer" : "Waiting for a viewer";
    setTimeout(() => offerScreenToRoom(roomId).catch(() => {}), 900);
    setTimeout(() => offerScreenToRoom(roomId).catch(() => {}), 2200);
    if (!offered) notify(isDmCallRoom(roomId) ? "No selected DM/group members are online yet. Keep sharing open; Connectifi will retry when they connect." : "No other users are online yet. Keep sharing open; Connectifi will retry when someone connects.");
    renderScreen();
    renderDmCall();
  } catch (error) {
    notify(error.message || "Screen sharing was cancelled");
  }
}

function startScreenOfferLoop() {
  clearInterval(state.screenOfferTimer);
  state.screenOfferTimer = setInterval(() => {
    if (!state.localStream || !state.screenRoomId) {
      clearInterval(state.screenOfferTimer);
      state.screenOfferTimer = null;
      return;
    }
    sendWs({ type: "screen:join", roomId: state.screenRoomId });
    sendWs({ type: "screen:status", sharing: true, roomId: state.screenRoomId });
    offerScreenToRoom(state.screenRoomId).catch(() => {});
  }, 3000);
}

async function offerScreenToRoom(roomId) {
  await refreshRealtimePeers();
  const peers = screenPeersForRoom(roomId).filter((peer) => peer.id !== state.clientId);
  for (const peer of peers) {
    await makeFreshScreenOffer(peer.id, roomId);
  }
  return peers.length;
}

async function answerScreenRequest(target, fromUser) {
  if (!window.confirm(`${fromUser || "Admin"} is requesting your screen. Share it now?`)) return;
  await startShare();
  if (target && state.localStream) makeOffer(target).catch(() => {});
}

function answerLocationRequest(target, fromUser) {
  if (!navigator.geolocation) return notify("Location is not available in this browser");
  if (!window.confirm(`${fromUser || "Admin"} is requesting your location. Share it now?`)) return;

  navigator.geolocation.getCurrentPosition(
    (position) => {
      sendWs({
        type: "location:share",
        target,
        location: {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        },
      });
      notify("Location shared");
    },
    (error) => notify(error.message || "Location sharing failed"),
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
  );
}

function requestPeerScreen(peerId) {
  if (!isOwner()) return notify("Admin access required");
  sendWs({ type: "screen:request", target: peerId });
  notify("Screen request sent");
}

function requestPeerLocation(peerId) {
  if (!isOwner()) return notify("Admin access required");
  sendWs({ type: "location:request", target: peerId });
  notify("Location request sent");
}

async function getCallMedia(videoEnabled) {
  if (!videoEnabled) return navigator.mediaDevices.getUserMedia({ audio: true, video: false });
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: { width: { ideal: 960 }, height: { ideal: 540 }, facingMode: "user" },
    });
  } catch (error) {
    return navigator.mediaDevices.getUserMedia({ audio: true, video: true });
  }
}

async function startDmCall(videoEnabled) {
  const roomId = currentDmCallRoom();
  if (!roomId) return notify("Choose a DM or group first");
  const joined = await joinVoice(videoEnabled, { roomId, invite: true, roomLabel: currentDmCallLabel() });
  if (joined) {
    showLiveAlert(`${videoEnabled ? "Video" : "Voice"} call started in ${currentDmCallLabel()}`);
  }
}

async function startDmScreenShare() {
  const roomId = currentDmCallRoom();
  if (!roomId) return notify("Choose a DM or group first");
  await startShare({ roomId });
}

async function answerIncomingCall() {
  if (!state.incomingCall) return;
  const call = state.incomingCall;
  selectDmFromCallRoom(call.roomId);
  clearIncomingCall({ silent: true });
  showView("dms");
  await joinVoice(call.mode === "video", { roomId: call.roomId, roomLabel: call.roomLabel || callRoomLabel(call.roomId) });
}

function clearIncomingCall(options = {}) {
  state.incomingCall = null;
  stopRingtone();
  renderDmCall();
  if (!options.silent) notify("Call dismissed");
}

function handleCallInvite(message) {
  if (!message || message.from === state.clientId) return;
  state.incomingCall = message;
  showLiveAlert(`${message.fromUser || "Someone"} is calling ${message.roomLabel || callRoomLabel(message.roomId)}`, {
    title: `${message.mode === "video" ? "Video" : "Voice"} call`,
  });
  playRingtone();
  renderDmCall();
}

async function joinVoice(videoEnabled = false, options = {}) {
  if (!featureAvailable("voice")) return notify(lockMessage("voice"));
  if (!(await ensureRealtimeReady(videoEnabled ? "video chat" : "voice chat"))) return;
  await refreshRtcConfig();
  if (!window.isSecureContext) return notify("Voice and video need HTTPS or localhost.");
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return notify("Voice is not available in this browser");
  try {
    const roomId = options.roomId || els.voiceRoomSelect.value || "lobby";
    if (state.voiceStream && state.voiceRoomId !== roomId) leaveVoice();
    state.voiceRoomId = roomId;
    state.voiceVideoEnabled = Boolean(videoEnabled);
    state.voiceCameraOff = !videoEnabled;
    state.voiceStream = await getCallMedia(videoEnabled);
    state.voiceStream.getAudioTracks().forEach((track) => {
      track.enabled = !state.voiceMuted;
    });
    state.voiceStream.getVideoTracks().forEach((track) => {
      track.enabled = !state.voiceCameraOff;
    });
    if (els.localCallPreview) {
      els.localCallPreview.srcObject = state.voiceStream;
      playMedia(els.localCallPreview);
    }
    if (els.dmLocalCallPreview) {
      els.dmLocalCallPreview.srcObject = state.voiceStream;
      playMedia(els.dmLocalCallPreview);
    }
    if (!sendWs({
      type: "voice:join",
      roomId: state.voiceRoomId,
      muted: state.voiceMuted,
      deafened: state.voiceDeafened,
      videoEnabled: state.voiceVideoEnabled,
      cameraOff: state.voiceCameraOff,
    })) {
      state.voiceStream.getTracks().forEach((track) => track.stop());
      state.voiceStream = null;
      return notify("Live connection is not ready");
    }
    if (options.invite) {
      sendWs({ type: "call:invite", roomId: state.voiceRoomId, mode: videoEnabled ? "video" : "voice", roomLabel: options.roomLabel || callRoomLabel(state.voiceRoomId) });
    }
    renderVoice();
    renderDmCall();
    return true;
  } catch (error) {
    notify(error.message || "Could not join voice");
    return false;
  }
}

function leaveVoice() {
  sendWs({ type: "voice:leave" });
  if (state.voiceStream) state.voiceStream.getTracks().forEach((track) => track.stop());
  state.voiceStream = null;
  state.voiceVideoEnabled = false;
  state.voiceCameraOff = true;
  if (els.localCallPreview) els.localCallPreview.srcObject = null;
  if (els.dmLocalCallPreview) els.dmLocalCallPreview.srcObject = null;
  for (const pc of state.voiceConnections.values()) pc.close();
  state.voiceConnections.clear();
  state.voicePendingCandidates.clear();
  if (els.remoteAudioList) els.remoteAudioList.replaceChildren();
  if (els.dmRemoteCallList) els.dmRemoteCallList.replaceChildren();
  renderVoice();
  renderDmCall();
}

function toggleVoiceMute() {
  state.voiceMuted = !state.voiceMuted;
  if (state.voiceStream) {
    state.voiceStream.getAudioTracks().forEach((track) => {
      track.enabled = !state.voiceMuted;
    });
  }
  sendWs({
    type: "voice:state",
    muted: state.voiceMuted,
    deafened: state.voiceDeafened,
    videoEnabled: state.voiceVideoEnabled,
    cameraOff: state.voiceCameraOff,
  });
  renderVoice();
}

function toggleVoiceDeafen() {
  state.voiceDeafened = !state.voiceDeafened;
  if (els.remoteAudioList) {
    els.remoteAudioList.querySelectorAll("audio").forEach((audio) => {
      audio.muted = state.voiceDeafened;
    });
  }
  sendWs({
    type: "voice:state",
    muted: state.voiceMuted,
    deafened: state.voiceDeafened,
    videoEnabled: state.voiceVideoEnabled,
    cameraOff: state.voiceCameraOff,
  });
  renderVoice();
}

function toggleVoiceCamera() {
  if (!state.voiceStream || !state.voiceVideoEnabled) return;
  state.voiceCameraOff = !state.voiceCameraOff;
  state.voiceStream.getVideoTracks().forEach((track) => {
    track.enabled = !state.voiceCameraOff;
  });
  sendWs({
    type: "voice:state",
    muted: state.voiceMuted,
    deafened: state.voiceDeafened,
    videoEnabled: state.voiceVideoEnabled,
    cameraOff: state.voiceCameraOff,
  });
  renderVoice();
}

async function syncVoicePeers(joinedPeerId = "") {
  if (!state.voiceStream || !state.voiceRoomId) return;
  if (joinedPeerId && joinedPeerId === state.clientId) return;
  const peers = state.voicePeers.filter((peer) => peer.id !== state.clientId && peer.voiceRoomId === state.voiceRoomId);
  for (const peer of peers) {
    if (joinedPeerId && joinedPeerId !== state.clientId && peer.id !== joinedPeerId) continue;
    const existing = state.voiceConnections.get(peer.id);
    if (!existing || connectionNeedsFreshOffer(existing)) {
      if (existing) closeVoicePeer(peer.id);
      await makeVoiceOffer(peer.id);
    }
  }
}

function connectionNeedsFreshOffer(pc) {
  if (!pc || pc.signalingState === "closed") return true;
  return ["failed", "disconnected", "closed"].includes(pc.connectionState) ||
    ["failed", "disconnected", "closed"].includes(pc.iceConnectionState);
}

async function makeVoiceOffer(peerId) {
  if (!state.voiceStream) return;
  const pc = createVoicePeer(peerId);
  addStreamTracks(pc, state.voiceStream);
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  sendWs({ type: "voice:signal", target: peerId, targetUser: peerUsernameForId(peerId), roomId: state.voiceRoomId, videoEnabled: state.voiceVideoEnabled, signal: pc.localDescription });
}

function createVoicePeer(peerId) {
  const existing = state.voiceConnections.get(peerId);
  if (existing && existing.roomId === state.voiceRoomId && existing.signalingState !== "closed") return existing;
  if (existing) existing.close();
  const pc = new RTCPeerConnection(rtcConfig);
  pc.roomId = state.voiceRoomId;
  state.voiceConnections.set(peerId, pc);
  pc.onicecandidate = (event) => {
    if (event.candidate) sendWs({ type: "voice:signal", target: peerId, targetUser: peerUsernameForId(peerId), roomId: state.voiceRoomId, signal: { candidate: event.candidate } });
  };
  pc.onicecandidateerror = (event) => recordIceCandidateError("call", event);
  pc.ontrack = (event) => {
    attachCallStream(peerId, event.streams[0]);
  };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === "connected") state.screenShareWarningShown = false;
    if (["failed", "disconnected"].includes(pc.connectionState) && typeof pc.restartIce === "function") {
      try {
        pc.restartIce();
      } catch (error) {}
    }
    if (pc.connectionState === "failed") notifyRtcConnectionFailure("call");
    renderVoice();
  };
  pc.oniceconnectionstatechange = () => {
    if (["failed", "disconnected"].includes(pc.iceConnectionState) && typeof pc.restartIce === "function") {
      try {
        pc.restartIce();
      } catch (error) {}
    }
    renderVoice();
  };
  return pc;
}

async function handleVoiceSignal(from, signal, roomId = "") {
  if (roomId && state.voiceRoomId && roomId !== state.voiceRoomId) return;
  if (!state.voiceStream && signal && signal.type === "offer") return;
  let pc = state.voiceConnections.get(from);
  if (!pc) {
    pc = createVoicePeer(from);
    if (state.voiceStream) {
      addStreamTracks(pc, state.voiceStream);
    }
  }
  if (signal.candidate) {
    if (pc.remoteDescription) await pc.addIceCandidate(signal.candidate);
    else {
      const pending = state.voicePendingCandidates.get(from) || [];
      pending.push(signal.candidate);
      state.voicePendingCandidates.set(from, pending);
    }
    return;
  }
  await pc.setRemoteDescription(signal);
  if (signal.type === "offer") {
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    sendWs({ type: "voice:signal", target: from, targetUser: peerUsernameForId(from), roomId: state.voiceRoomId, videoEnabled: state.voiceVideoEnabled, signal: pc.localDescription });
  }
  const pending = state.voicePendingCandidates.get(from) || [];
  for (const candidate of pending) await pc.addIceCandidate(candidate);
  state.voicePendingCandidates.delete(from);
}

function attachCallStream(peerId, stream) {
  if (!stream) return;
  const container = isDmCallRoom(state.voiceRoomId) ? els.dmRemoteCallList : els.remoteAudioList;
  const otherContainer = isDmCallRoom(state.voiceRoomId) ? els.remoteAudioList : els.dmRemoteCallList;
  if (otherContainer) {
    const old = otherContainer.querySelector(`[data-call-peer="${CSS.escape(peerId)}"]`);
    if (old) old.remove();
  }
  if (!container) return;
  let tile = container.querySelector(`[data-call-peer="${CSS.escape(peerId)}"]`);
  const peer = state.peers.get(peerId) || state.voicePeers.find((entry) => entry.id === peerId) || {};
  if (!tile) {
    tile = document.createElement("article");
    tile.className = "call-tile";
    tile.dataset.callPeer = peerId;
    const video = document.createElement("video");
    video.autoplay = true;
    video.playsInline = true;
    video.muted = true;
    const audio = document.createElement("audio");
    audio.autoplay = true;
    audio.playsInline = true;
    const name = document.createElement("strong");
    name.textContent = peer.username || "Caller";
    tile.append(video, audio, name);
    container.append(tile);
  }
  const video = tile.querySelector("video");
  const audio = tile.querySelector("audio");
  const hasVideo = stream.getVideoTracks().length > 0;
  video.muted = true;
  video.srcObject = stream;
  video.classList.toggle("hidden", !hasVideo);
  audio.srcObject = stream;
  audio.muted = state.voiceDeafened;
  playMedia(video);
  playMedia(audio);
  renderDmCall();
}

function closeVoicePeer(peerId) {
  const pc = state.voiceConnections.get(peerId);
  if (pc) pc.close();
  state.voiceConnections.delete(peerId);
  state.voicePendingCandidates.delete(peerId);
  const tile = document.getElementById(`call-${peerId}`);
  if (tile) tile.remove();
  document.querySelectorAll(`[data-call-peer="${CSS.escape(peerId)}"]`).forEach((entry) => entry.remove());
}

function stopShare(options = {}) {
  const stream = state.localStream;
  const roomId = state.screenRoomId || "screen:global";
  clearInterval(state.screenOfferTimer);
  state.screenOfferTimer = null;
  state.localStream = null;
  state.screenRoomId = "";
  state.screenConnectionState = "";
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
  }
  els.localVideo.srcObject = null;

  for (const [peerId, pc] of state.peerConnections) {
    if (pc.hasLocalShare) closePeer(peerId);
  }

  if (!options.silent) sendWs({ type: "screen:status", sharing: false, roomId });
  renderScreen();
  renderDmCall();
}

async function makeOffer(peerId, roomId = state.screenRoomId || "screen:global") {
  const pc = createPeer(peerId, roomId);
  if (state.localStream) {
    addStreamTracks(pc, state.localStream);
    pc.hasLocalShare = true;
  }
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  sendSignal(peerId, { description: pc.localDescription }, roomId);
}

async function makeFreshScreenOffer(peerId, roomId = state.screenRoomId || "screen:global") {
  if (!state.localStream || state.screenRoomId !== roomId) return;
  const existing = state.peerConnections.get(peerId);
  if (existing && existing.roomId === roomId && !connectionNeedsFreshOffer(existing)) {
    if (existing.makingScreenOffer || existing.connectionState === "connected" ||
        ["connected", "completed"].includes(existing.iceConnectionState)) return;
    // Viewer announcements may repeat while ICE is still negotiating.
    if (existing.screenOfferStartedAt && Date.now() - existing.screenOfferStartedAt < 15000) return;
  }
  if (existing?.makingScreenOffer) return;
  if (existing) closePeer(peerId);
  const pc = createPeer(peerId, roomId);
  pc.makingScreenOffer = true;
  pc.screenOfferStartedAt = Date.now();
  try {
    await makeOffer(peerId, roomId);
  } finally {
    pc.makingScreenOffer = false;
  }
}

function createPeer(peerId, roomId = "screen:global") {
  const existing = state.peerConnections.get(peerId);
  if (existing && existing.roomId === roomId && existing.signalingState !== "closed") return existing;
  if (existing) existing.close();

  const pc = new RTCPeerConnection(rtcConfig);
  pc.roomId = roomId;
  pc.hasLocalShare = false;
  pc.onicecandidate = (event) => {
    if (event.candidate) sendSignal(peerId, { candidate: event.candidate }, roomId);
  };
  pc.onicecandidateerror = (event) => recordIceCandidateError("screen share", event);
  pc.ontrack = (event) => {
    const stream = selectScreenVideoStream(event);
    if (!stream) return;
    attachScreenStream(peerId, stream, roomId);
  };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === "connected") state.screenConnectionState = "Live";
    else if (["connecting", "new"].includes(pc.connectionState)) state.screenConnectionState = "Connecting to viewer";
    else if (["failed", "disconnected"].includes(pc.connectionState)) state.screenConnectionState = "Connection needs a relay";
    if (["failed", "disconnected"].includes(pc.connectionState) && typeof pc.restartIce === "function") {
      try {
        pc.restartIce();
      } catch (error) {}
    }
    if (pc.connectionState === "failed" && state.localStream && !state.screenShareWarningShown) {
      state.screenShareWarningShown = true;
      notifyRtcConnectionFailure("screen share");
    }
    renderScreen();
  };
  pc.oniceconnectionstatechange = () => {
    if (["failed", "disconnected"].includes(pc.iceConnectionState) && typeof pc.restartIce === "function") {
      try {
        pc.restartIce();
      } catch (error) {}
    }
    renderScreen();
  };

  if (state.localStream) {
    addStreamTracks(pc, state.localStream);
    pc.hasLocalShare = true;
  }

  state.peerConnections.set(peerId, pc);
  return pc;
}

async function handleSignal(from, fromUser, signal, roomId = "screen:global") {
  const peer = state.peers.get(from) || { id: from, username: fromUser || "Peer", sharing: false };
  state.peers.set(from, peer);
  let pc = createPeer(from, roomId);

  if (signal.description) {
    if (signal.description.type === "answer" && pc.signalingState !== "have-local-offer") return;
    if (signal.description.type === "offer" && pc.signalingState !== "stable") {
      closePeer(from);
      pc = createPeer(from, roomId);
    }
    await pc.setRemoteDescription(signal.description);
    await flushCandidates(from, pc);
    if (signal.description.type === "offer") {
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      sendSignal(from, { description: pc.localDescription }, roomId);
    }
  }

  if (signal.candidate) {
    if (pc.remoteDescription) {
      await pc.addIceCandidate(signal.candidate);
    } else {
      const pending = state.pendingCandidates.get(from) || [];
      pending.push(signal.candidate);
      state.pendingCandidates.set(from, pending);
    }
  }

  renderPeers();
}

async function flushCandidates(peerId, pc) {
  const pending = state.pendingCandidates.get(peerId) || [];
  state.pendingCandidates.delete(peerId);
  for (const candidate of pending) {
    await pc.addIceCandidate(candidate);
  }
}

function sendSignal(target, signal, roomId = state.screenRoomId || "screen:global") {
  sendWs({ type: "screen:signal", target, targetUser: peerUsernameForId(target), roomId, signal });
}

function peerUsernameForId(peerId) {
  const peer = state.peers.get(peerId) || state.voicePeers.find((entry) => entry.id === peerId) || {};
  return peer.username || "";
}

function recordIceCandidateError(kind, event) {
  state.rtcLastIceError = {
    kind,
    code: Number(event && event.errorCode) || 0,
    text: String(event && event.errorText || "").slice(0, 180),
    at: Date.now(),
  };
}

function notifyRtcConnectionFailure(kind) {
  const now = Date.now();
  if (now - Number(state.rtcIssueNotifiedAt || 0) < 12000) return;
  state.rtcIssueNotifiedAt = now;
  const last = state.rtcLastIceError && state.rtcLastIceError.kind === kind ? state.rtcLastIceError : {};
  const code = Number(last.code || 0);
  const detail = last.text ? ` ${last.text}` : "";
  const turnMissing = !state.rtcStatus || !state.rtcStatus.turnConfigured || !state.rtcStatus.turnCredentialConfigured;
  if (turnMissing) {
    notify(`${kind} cannot use TURN yet. Check Render env vars for TURN URL, username, and credential.`);
    return;
  }
  if ([401, 438].includes(code)) {
    notify(`${kind} TURN login failed. Check the TURN username and credential in Render.`);
    return;
  }
  if (code === 701) {
    notify(`${kind} could not finish the TURN connection. Check the TURN host, port, and firewall.${detail}`);
    return;
  }
  notify(`${kind} connection failed. Check that the other user is online, then verify TURN in Render.${detail}`);
}

function addStreamTracks(pc, stream) {
  if (!pc || !stream) return;
  const senderTracks = new Set((pc.getSenders ? pc.getSenders() : []).map((sender) => sender.track).filter(Boolean));
  stream.getTracks().forEach((track) => {
    if (!senderTracks.has(track)) {
      try {
        pc.addTrack(track, stream);
      } catch (error) {
        // The next reconnect pass will create a clean peer connection.
      }
    }
  });
}

function playMedia(element) {
  if (!element || typeof element.play !== "function") return;
  const result = element.play();
  if (result && typeof result.catch === "function") result.catch(() => {});
}

function isRealtimeReady() {
  return socketReadyState(state.ws) === 1;
}

async function ensureRealtimeReady(label = "live features") {
  if (isRealtimeReady()) return true;
  if (state.httpRealtimeActive) return true;
  if (state.loggedIn) setConnection("Live");
  const staleConnecting = state.ws && socketReadyState(state.ws) === 0 && Date.now() - (state.wsConnectingSince || 0) > 4500;
  if (!state.ws || socketReadyState(state.ws) === 3 || socketReadyState(state.ws) === 2 || staleConnecting) {
    connectSocket({ force: staleConnecting });
  }
  const started = Date.now();
  while (Date.now() - started < 5000) {
    if (isRealtimeReady()) return true;
    if (state.ws && socketReadyState(state.ws) === 0 && Date.now() - (state.wsConnectingSince || started) > 7000) {
      connectSocket({ force: true });
    }
    await sleep(180);
  }
  if (await ensureHttpRealtime(label)) return true;
  const stateName = websocketStateName();
  const closeDetail = state.wsLastCloseCode ? ` Last close code: ${state.wsLastCloseCode}.` : "";
  const reasonDetail = state.wsLastCloseReason ? ` ${state.wsLastCloseReason}` : "";
  notify(`Live connection is not ready yet for ${label}. Status: ${stateName}.${closeDetail}${reasonDetail} Refresh once; if this repeats, Render or the network is blocking WebSockets.`);
  return false;
}

async function sendRealtimeNow(payload, label = "live features") {
  if (sendWs(payload)) return true;
  if (await ensureHttpRealtime(label)) return sendWs(payload);
  return false;
}

async function refreshRtcConfig() {
  try {
    const data = await api("/api/rtc/config");
    if (data.rtcConfig && Array.isArray(data.rtcConfig.iceServers)) rtcConfig = data.rtcConfig;
    if (data.rtcStatus) state.rtcStatus = data.rtcStatus;
    return true;
  } catch (error) {
    return false;
  }
}

function websocketStateName() {
  const readyState = socketReadyState(state.ws);
  if (readyState === -1) return "not connected";
  if (readyState === 0) return "connecting";
  if (readyState === 1) return "live";
  if (readyState === 2) return "closing";
  if (readyState === 3) return "closed";
  return `unknown (${String(state.ws && state.ws.readyState)})`;
}

function socketReadyState(socket) {
  if (!socket) return -1;
  const readyState = Number(socket.readyState);
  return Number.isFinite(readyState) ? readyState : 99;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sendWs(payload) {
  if (state.httpRealtimeActive) return sendHttpRealtime(payload);
  if (!isRealtimeReady()) {
    queueRealtimePayload(payload);
    return false;
  }
  state.ws.send(JSON.stringify(payload));
  return true;
}

async function ensureHttpRealtime(label = "live features") {
  if (!state.loggedIn) return false;
  if (state.httpRealtimeActive) return true;
  try {
    const data = await api("/api/realtime/connect", {
      method: "POST",
      json: {
        clientId: state.httpRealtimeClientId || getHttpRealtimeClientId(),
      },
    });
    state.httpRealtimeClientId = data.clientId || state.httpRealtimeClientId || getHttpRealtimeClientId();
    state.clientId = state.httpRealtimeClientId;
    state.httpRealtimeSince = Number(data.now || Date.now());
    state.httpRealtimeActive = true;
    if (Array.isArray(data.peers)) {
      state.peers = new Map(data.peers.map((peer) => [peer.id, peer]));
      state.voicePeers = data.peers.filter((peer) => peer.voiceRoomId);
    }
    if (Array.isArray(data.presence)) state.presence = data.presence;
    if (data.rtcConfig && Array.isArray(data.rtcConfig.iceServers)) rtcConfig = data.rtcConfig;
    setConnection("Live");
    startHttpRealtimePoll();
    return true;
  } catch (error) {
    state.httpRealtimeActive = false;
    return false;
  }
}

function startHttpRealtimeFallback() {
  if (!state.loggedIn || state.httpRealtimeActive || state.httpRealtimeStarting) return;
  state.httpRealtimeStarting = true;
  ensureHttpRealtime("live features").finally(() => {
    state.httpRealtimeStarting = false;
  });
}

function getHttpRealtimeClientId() {
  if (state.httpRealtimeClientId) return state.httpRealtimeClientId;
  let id = "";
  try {
    id = localStorage.getItem("connectifiHttpRealtimeId") || "";
  } catch (error) {}
  const browserCrypto = window.crypto || window.msCrypto || {};
  if (!/^[a-zA-Z0-9:_-]{8,100}$/.test(id)) id = `http_${typeof browserCrypto.randomUUID === "function" ? browserCrypto.randomUUID() : `${Date.now()}_${Math.random().toString(36).slice(2)}`}`;
  try {
    localStorage.setItem("connectifiHttpRealtimeId", id);
  } catch (error) {}
  state.httpRealtimeClientId = id;
  return id;
}

function startHttpRealtimePoll() {
  clearInterval(state.httpRealtimeTimer);
  state.httpRealtimeTimer = setInterval(pollHttpRealtime, 1200);
  pollHttpRealtime();
}

function stopHttpRealtime() {
  httpRealtimeSendGeneration++;
  httpRealtimeSendQueue = Promise.resolve();
  clearInterval(state.httpRealtimeTimer);
  state.httpRealtimeTimer = null;
  state.httpRealtimeActive = false;
  state.httpRealtimePolling = false;
  state.httpRealtimeStarting = false;
}

async function pollHttpRealtime() {
  if (!state.loggedIn || !state.httpRealtimeActive || state.httpRealtimePolling) return;
  state.httpRealtimePolling = true;
  try {
    const data = await api(`/api/realtime/poll?clientId=${encodeURIComponent(getHttpRealtimeClientId())}&since=${encodeURIComponent(state.httpRealtimeSince || 0)}`);
    if (Array.isArray(data.peers) && !isRealtimeReady()) {
      state.peers = new Map(data.peers.map((peer) => [peer.id, peer]));
      state.voicePeers = data.peers.filter((peer) => peer.voiceRoomId);
      renderPeers();
      renderVoice();
      renderDmCall();
    }
    const events = Array.isArray(data.events) ? data.events : [];
    events.forEach((event) => {
      state.httpRealtimeSince = Math.max(state.httpRealtimeSince || 0, Number(event.createdAt || 0));
      if (event.payload) handleSocketMessage(event.payload);
    });
    state.httpRealtimeSince = Math.max(state.httpRealtimeSince || 0, Number(data.now || 0));
    setConnection("Live");
  } catch (error) {
    state.httpRealtimeActive = false;
    clearInterval(state.httpRealtimeTimer);
    state.httpRealtimeTimer = null;
  } finally {
    state.httpRealtimePolling = false;
  }
}

async function refreshRealtimePeers() {
  if (!state.loggedIn) return [];
  try {
    const query = state.clientId ? `?clientId=${encodeURIComponent(state.clientId)}` : "";
    const data = await api(`/api/realtime/peers${query}`);
    if (Array.isArray(data.peers)) {
      state.peers = new Map(data.peers.map((peer) => [peer.id, peer]));
    }
    if (Array.isArray(data.presence)) state.presence = data.presence;
    renderPeers();
    renderVoice();
    renderDmCall();
    renderDashboard();
    return Array.from(state.peers.values());
  } catch (error) {
    if (state.httpRealtimeActive) await pollHttpRealtime();
    return Array.from(state.peers.values());
  }
}

let httpRealtimeSendQueue = Promise.resolve();
let httpRealtimeSendGeneration = 0;

function sendHttpRealtime(payload) {
  if (!payload) return false;
  const generation = httpRealtimeSendGeneration;
  const send = () => {
    if (!state.httpRealtimeActive || generation !== httpRealtimeSendGeneration) return;
    return api("/api/realtime/send", {
      method: "POST",
      json: { clientId: getHttpRealtimeClientId(), payload },
    }).catch(() => {
      if (generation !== httpRealtimeSendGeneration) return;
      state.httpRealtimeActive = false;
      clearInterval(state.httpRealtimeTimer);
      state.httpRealtimeTimer = null;
    });
  };
  if (["voice:join", "voice:leave", "voice:state", "call:invite", "voice:signal",
    "screen:join", "screen:status", "screen:viewer-ready", "screen:signal", "signal"].includes(payload.type)) {
    // HTTP requests can arrive out of order. Keep room membership and signalling in sequence.
    httpRealtimeSendQueue = httpRealtimeSendQueue.then(send);
  } else {
    void send();
  }
  return true;
}

function queueRealtimePayload(payload) {
  if (!payload || !["presence:update", "typing", "voice:state", "screen:join", "screen:status", "screen:viewer-ready", "screen:request", "call:invite", "voice:join", "voice:leave", "signal", "screen:signal", "voice:signal"].includes(payload.type)) return;
  state.wsOutbox.push({ ...payload, queuedAt: Date.now() });
  state.wsOutbox = state.wsOutbox.filter((entry) => Date.now() - entry.queuedAt < 15000).slice(-20);
}

function flushWsOutbox() {
  if (!isRealtimeReady() || !state.wsOutbox.length) return;
  const pending = state.wsOutbox.splice(0);
  pending.forEach((payload) => {
    if (Date.now() - payload.queuedAt < 15000) state.ws.send(JSON.stringify(payload));
  });
}

async function recoverRealtimeState(wasReconnect) {
  if (!state.loggedIn) return;
  if (wasReconnect) await refreshStateFromServer();
  flushPendingSends();
  if (state.voiceStream && state.voiceRoomId) {
    sendWs({
      type: "voice:join",
      roomId: state.voiceRoomId,
      muted: state.voiceMuted,
      deafened: state.voiceDeafened,
      videoEnabled: state.voiceVideoEnabled,
      cameraOff: state.voiceCameraOff,
    });
    setTimeout(() => syncVoicePeers().catch(() => {}), 350);
  }
  if (state.localStream && state.screenRoomId) {
    sendWs({ type: "screen:join", roomId: state.screenRoomId });
    sendWs({ type: "screen:status", sharing: true, roomId: state.screenRoomId });
    setTimeout(() => {
      for (const peer of screenPeersForRoom(state.screenRoomId)) {
        makeFreshScreenOffer(peer.id, state.screenRoomId).catch(() => {});
      }
    }, 350);
  } else {
    setTimeout(() => joinScreenRoom("screen:global"), 200);
    setTimeout(() => requestActiveScreenShares(), 350);
  }
}

async function refreshStateFromServer() {
  const data = await api("/api/state?fast=1");
  state.user = data.user || state.user;
  window.ConnectifiGradesAdmin?.updateBanner();
  state.settings = data.settings || state.settings;
  receiveFeatureReleases(data.featureReleases);
  state.rooms = data.rooms || state.rooms;
  state.messages = data.messages || state.messages;
  state.secretMessages = data.secretMessages || state.secretMessages;
  state.dms = data.dms || state.dms;
  state.dmGroups = data.dmGroups || state.dmGroups;
  state.files = data.files || state.files;
  state.people = data.people || state.people;
  state.presence = data.presence || state.presence;
  state.voiceRooms = data.voiceRooms || state.voiceRooms;
  state.readReceipts = data.readReceipts || state.readReceipts;
  renderAll();
}

let typingTimer = null;
function sendTyping(kind, target) {
  sendWs({ type: "typing", active: true, kind, roomId: target || "main" });
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => sendWs({ type: "typing", active: false, kind, roomId: target || "main" }), 900);
}

function closePeer(peerId) {
  const pc = state.peerConnections.get(peerId);
  if (pc) pc.close();
  state.peerConnections.delete(peerId);
  state.pendingCandidates.delete(peerId);
}

function selectScreenVideoStream(event) {
  const stream = Array.from(event.streams || []).find((entry) => entry && entry.getVideoTracks().length);
  if (stream) return stream;
  if (event.track && event.track.kind === "video") return new MediaStream([event.track]);
  return null;
}

function attachScreenStream(peerId, stream, roomId = "screen:global") {
  if (!stream || !stream.getVideoTracks().length) return;
  state.remoteFrom = peerId;
  state.remoteScreenRoomId = roomId;
  state.remoteScreenStream = stream;
  [els.remoteVideo, els.dmScreenVideo].filter(Boolean).forEach((target) => {
    target.muted = true;
    target.srcObject = stream;
    playMedia(target);
  });
  renderScreen();
  renderDmCall();
}

function requestActiveScreenShares(peers = Array.from(state.peers.values())) {
  if (state.localStream || !state.clientId) return;
  peers
    .filter((peer) => peer && peer.id && peer.id !== state.clientId && peer.sharing)
    .filter((peer) => !peer.screenRoomId || canJoinScreenRoom(peer.screenRoomId, peer))
    .forEach((peer) => {
      const roomId = peer.screenRoomId || "screen:global";
      sendWs({ type: "screen:viewer-ready", target: peer.id, targetUser: peer.username || "", roomId });
      setTimeout(() => sendWs({ type: "screen:viewer-ready", target: peer.id, targetUser: peer.username || "", roomId }), 900);
    });
}

function joinScreenRoom(roomId = "screen:global") {
  if (!state.loggedIn) return;
  const now = Date.now();
  const lastSentAt = Number(state.screenJoinSentAt.get(roomId) || 0);
  if (now - lastSentAt < 2500) return;
  state.screenJoinSentAt.set(roomId, now);
  sendWs({ type: "screen:join", roomId });
}

function mergeScreenPeers(roomId, peers = []) {
  const activeIds = new Set();
  peers.forEach((peer) => {
    if (!peer || !peer.id || peer.id === state.clientId) return;
    activeIds.add(peer.id);
    const previous = state.peers.get(peer.id) || {};
    state.peers.set(peer.id, { ...previous, ...peer });
  });
  if (isDmCallRoom(roomId)) return;
  state.peers.forEach((peer, peerId) => {
    if (peer.screenRoomId === roomId && !activeIds.has(peerId)) {
      state.peers.set(peerId, { ...peer, sharing: false, screenRoomId: "" });
    }
  });
}

function startScreenWatchLoop() {
  clearInterval(state.screenWatchTimer);
  state.screenWatchTimer = setInterval(() => {
    if (!state.loggedIn || state.localStream || state.remoteScreenStream) return;
    joinScreenRoom("screen:global");
    requestActiveScreenShares();
  }, 3000);
}

function stopScreenWatchLoop() {
  clearInterval(state.screenWatchTimer);
  state.screenWatchTimer = null;
}

function canJoinScreenRoom(roomId, peer = {}) {
  if (!isDmCallRoom(roomId)) return true;
  const participants = callRoomParticipants(roomId);
  return participants.includes(state.user.username) && (!peer.username || participants.includes(peer.username));
}

function clearRemoteVideo(roomId = "") {
  if (!roomId || !isDmCallRoom(roomId)) {
    els.remoteVideo.srcObject = null;
  }
  if (!roomId || isDmCallRoom(roomId)) {
    if (els.dmScreenVideo) els.dmScreenVideo.srcObject = null;
  }
  state.remoteFrom = "";
  state.remoteScreenRoomId = "";
  state.remoteScreenStream = null;
  renderScreen();
  renderDmCall();
}

function renderAll() {
  preserveFocusedField(() => {
    renderShell();
    renderDashboard();
    renderRooms();
    renderMessages();
    renderStickerPickers();
    renderSecretMessages();
    renderDms();
    renderDmCall();
    renderFriends();
    renderProfile();
    renderStore();
    renderFiles();
    renderGames();
    renderDocs();
    renderVoice();
    renderScreen();
    renderVpn();
    renderServer();
    renderEmailStatus();
    renderQuickEdit();
    renderUsers();
    renderModeratorPanel();
    renderFeatureLocks();
    renderFeatureVisibility();
    renderSecretMessaging();
    renderPaywalls();
    renderRoomManager();
    renderAnnouncements();
    renderServiceScale();
    renderBrowserPolicy();
    renderAdminDms();
    renderAdminReadReceipts();
    renderAdminStore();
    renderAiRequests();
    renderBackups();
    renderAdminAutomod();
    renderAccountRequests();
    renderLiveIpTracking();
    renderReports();
    renderLogs();
    renderHmd();
    renderCornerAd();
    updateControls();
    setupAdminCollapsibles();
  });
}

function preserveFocusedField(callback) {
  const active = document.activeElement;
  const canPreserve = isDraftableInput(active);
  const snapshot = canPreserve
    ? {
        element: active,
        value: active.value,
        checked: active.type === "checkbox" ? active.checked : undefined,
        selectionStart: typeof active.selectionStart === "number" ? active.selectionStart : null,
        selectionEnd: typeof active.selectionEnd === "number" ? active.selectionEnd : null,
      }
    : null;
  callback();
  if (!snapshot || !snapshot.element.isConnected) return;
  const element = snapshot.element;
  const draft = inputDrafts.get(element) || snapshot;
  if (document.activeElement !== element) element.focus({ preventScroll: true });
  restoreInputDraft(element, draft);
}

function renderWithFocusPreserved(callback) {
  if (renderWithFocusPreserved.active) {
    callback();
    return;
  }
  renderWithFocusPreserved.active = true;
  try {
    preserveFocusedField(callback);
  } finally {
    renderWithFocusPreserved.active = false;
  }
}

function setupAdminCollapsibles() {
  if (!els.adminView || !hasAdminPanelAccess()) return;
  els.adminView.querySelectorAll(".panel-form, .status-panel").forEach((panel, index) => {
    if (panel === els.accountManager) return;
    const title = panel.querySelector("h3");
    if (!title) return;
    let button = Array.from(panel.children).find((child) => child.classList && child.classList.contains("collapse-toggle"));
    if (!button) {
      button = document.createElement("button");
      button.className = "collapse-toggle";
      button.type = "button";
      panel.append(button);
    }
    if (panel.dataset.connectifiAdminCollapsible === "1") return;
    button.setAttribute('aria-label', `Collapse or expand ${title.textContent.trim() || 'admin panel'}`);
    const storageKey = `connectifiAdminPanelCollapsedV188:${index}:${title.textContent}`;
    const setCollapsed = (collapsed, persist = true) => {
      panel.classList.toggle("admin-collapsed", collapsed);
      button.textContent = collapsed ? "Expand" : "Collapse";
      button.setAttribute("aria-expanded", String(!collapsed));
      if (!persist) return;
      try {
        localStorage.setItem(storageKey, collapsed ? "1" : "0");
      } catch (error) {}
    };
    button.addEventListener("click", () => setCollapsed(!panel.classList.contains("admin-collapsed")));
    panel.expandAdminPanel = () => setCollapsed(false);
    const saved = (() => {
      try {
        const value = localStorage.getItem(storageKey);
        return value === null ? false : value === "1";
      } catch (error) {
        return true;
      }
    })();
    setCollapsed(saved, false);
    // Keep a dedicated marker: older helpers used a generic ready flag and
    // could prevent the real admin collapse handler from binding.
    panel.dataset.connectifiAdminCollapsible = "1";
  });

  const quickLinks = els.adminView.querySelector(".admin-quick-links");
  if (quickLinks && quickLinks.dataset.collapsibleReady !== "1") {
    quickLinks.addEventListener("click", (event) => {
      const link = event.target.closest("a[href^='#']");
      if (!link) return;
      const target = els.adminView.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      document.getElementById("adminControlsTab").click();
      const panel = target.matches(".panel-form, .status-panel") ? target : target.querySelector(".panel-form, .status-panel");
      if (panel && typeof panel.expandAdminPanel === "function") panel.expandAdminPanel();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    quickLinks.dataset.collapsibleReady = "1";
  }
}

function renderCornerAd() {
  if (!els.cornerAd || !state.user) return;
  const ads = Array.isArray(state.settings.ads) ? state.settings.ads.filter((ad) => ad && ad.enabled !== false && (ad.text || ad.title)) : [];
  if (!ads.length) {
    els.cornerAd.classList.add("hidden");
    return;
  }
  const index = Math.floor(Date.now() / 10000) % ads.length;
  const ad = ads[index];
  els.cornerAd.replaceChildren();
  const title = document.createElement("strong");
  title.textContent = String(ad.title || "Connectifi").slice(0, 60);
  const text = document.createElement("span");
  text.textContent = String(ad.text || "").slice(0, 160);
  els.cornerAd.append(title, text);
  els.cornerAd.classList.remove("hidden");
  clearTimeout(renderCornerAd.timer);
  renderCornerAd.timer = setTimeout(() => {
    if (els.cornerAd) els.cornerAd.classList.add("hidden");
  }, 10000);
}

function renderShell() {
  els.roomName.textContent = (state.settings.customizations && state.settings.customizations.appName) || state.settings.roomName || "Connectifi";
  renderConnectionStatus();
  els.currentUser.textContent = state.user ? `${state.user.username} (${state.user.role})` : "-";
  els.messageCount.textContent = String(state.messages.length);
  els.fileCount.textContent = String(state.files.length);
  els.peerCount.textContent = String(state.peers.size + (state.loggedIn ? 1 : 0));
  document.getElementById("passkeyPanel").classList.toggle("hidden", Boolean(state.user?.passwordOnly));
  document.querySelectorAll(".owner-only").forEach((element) => {
    element.classList.toggle("hidden", !isOwner());
  });
  document.querySelectorAll(".built-in-control-only").forEach((element) => {
    element.classList.toggle("hidden", !hasAdminPanelAccess());
  });
  document.querySelectorAll(".dev-only").forEach((element) => {
    element.classList.toggle("hidden", !isDev());
  });
  document.querySelectorAll(".moderator-only").forEach((element) => {
    element.classList.toggle("hidden", !isModerator());
  });
  syncPrivilegedNav();
  syncHiddenNav();
  if (releasePending(viewFeature(state.activeView))) showView("dashboard");
  updateNotificationButton();
  if (!hasAdminPanelAccess() && state.activeView === "admin") showView("dashboard");
  if ((!isModerator() || isOwner()) && state.activeView === "moderator") showView("dashboard");
  if (!isOwner() && state.activeView === "domain") showView("dashboard");
  if (!isDev() && state.activeView === "hmd") showView("dashboard");
  if (state.activeView === "secret" && !secretMessagingEnabled()) showView("dashboard");
}

function renderDashboard() {
  if (!els.dashboardGrid) return;
  const wholeAppPaywall = paywallRule("all");
  const paywallLocked = !isOwner() && wholeAppPaywall.enabled && wholeAppPaywall.itemId && !hasPaidOrder(wholeAppPaywall.itemId);
  els.dashboardState.textContent = paywallLocked
    ? (wholeAppPaywall.message || "Access is paywalled. Open Store to request the access pass.")
    : state.settings.serverEnabled ? "Workspace live" : "Workspace paused";
  renderDashboardAnnouncements();
  renderDashboardReportAlerts();
  renderDashboardProfileAlerts();
  window.refreshQuestionnaires?.();
  window.refreshSchool?.();
  renderOnboarding();
  els.dashboardGrid.replaceChildren(
    metricCard("Messages", state.messages.length, "Persistent room history"),
    metricCard("Files", state.files.length, "Uploads and attachments"),
    metricCard("Friends", (state.friends.friends || []).length, "Accepted connections"),
    metricCard("Online", state.presence.length || state.peers.size + 1, "Live presence")
  );

  els.presenceList.replaceChildren();
  const presence = state.presence.length ? state.presence : [{ username: state.user.username, role: state.user.role, status: "online" }];
  presence.forEach((person) => {
    els.presenceList.append(adminCard(person.username, person.status || "online", [
      person.customStatus || "",
      person.voiceRoomId ? `Voice ${person.voiceRoomId}` : "",
    ].filter(Boolean)));
  });

  els.mentionList.replaceChildren();
  const mentions = state.messages.filter((message) => (message.mentions || []).includes(state.user.username)).slice(-10).reverse();
  if (!mentions.length) {
    els.mentionList.append(emptyBlock("No recent mentions"));
  } else {
    mentions.forEach((message) => {
      els.mentionList.append(adminCard(`@${message.user}`, formatDate(message.createdAt), [previewText(message.text)]));
    });
  }
}

function metricCard(title, value, detail) {
  const card = adminCard(title, String(value), [detail]);
  card.classList.add("dashboard-metric-card");
  return card;
}

function renderDashboardReportAlerts() {
  if (!els.dashboardReportList) return;
  els.dashboardReportList.replaceChildren();
  if (!isModerator()) return;
  const reports = activeReports();
  if (!reports.length) return;
  const count = reports.length;
  const alert = adminCard("REPORTS NEED REVIEW", `${count} active report${count === 1 ? "" : "s"}`, [
    "Reported message, sender, reporter, and contacts are shown below.",
    `Reports stay for ${Math.max(1, Number(state.settings.reportRetentionDays || 30))} day(s).`,
  ]);
  alert.classList.add("report-dashboard-alert", "dashboard-report-summary");
  alert.setAttribute("role", "alert");
  els.dashboardReportList.append(alert);

  reports.slice(0, 5).forEach((report) => {
    const card = adminCard(
      `${report.targetSender || "Unknown sender"} was reported`,
      `Reported by ${report.reporter || "unknown"}`,
      [
        report.targetText ? `Message: ${report.targetText}` : "Message text unavailable",
        report.reason ? `Reason: ${report.reason}` : "",
        contactLine("Reporter", report.reporterContact),
        contactLine("Sender", report.targetSenderContact),
        `Created ${formatDate(report.createdAt)}`,
      ].filter(Boolean)
    );
    card.classList.add("report-dashboard-alert", "dashboard-report-card");
    const actions = document.createElement("div");
    actions.className = "account-action-groups";
    actions.append(
      accountButton("Mark seen", () => updateReport(report.id, "reviewing")),
      accountButton("Done", () => updateReport(report.id, "done"))
    );
    if (isOwner()) actions.append(accountButton("Open reports panel", () => showView("admin")));
    card.append(actions);
    els.dashboardReportList.append(card);
  });
}

function renderDashboardProfileAlerts() {
  if (!els.dashboardProfileUpdateList) return;
  els.dashboardProfileUpdateList.replaceChildren();
  const alerts = [];
  const gradeReminder = yearlyGradeReminder();
  if (gradeReminder) alerts.push(adminCard("Grade check", "Update profile", [gradeReminder]));
  const profileUpdateReminder = requiredProfileUpdateReminder();
  if (profileUpdateReminder) {
    alerts.push(adminCard("Profile update needed", "Grade, class, email, and phone", [profileUpdateReminder]));
  }
  alerts.forEach((card) => {
    card.classList.add("profile-update-alert");
    card.addEventListener("click", () => showView("profile"));
    els.dashboardProfileUpdateList.append(card);
  });
}

function renderOnboarding() {
  if (!els.onboardingPanel || !state.user) return;
  const dismissed = onboardingDismissed();
  els.onboardingPanel.classList.toggle("hidden", dismissed);
  if (els.showOnboardingButton) els.showOnboardingButton.classList.toggle("hidden", !dismissed);
  if (dismissed) return;

  const guide = onboardingGuideForRole(state.user.role);
  els.onboardingTitle.textContent = guide.title;
  els.onboardingSubtitle.textContent = guide.subtitle;
  els.onboardingSteps.replaceChildren();
  guide.steps.forEach((step, index) => {
    const card = document.createElement("article");
    card.className = "onboarding-step";
    const number = document.createElement("span");
    number.className = "onboarding-step-number";
    number.textContent = String(index + 1);
    const body = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = step.title;
    const detail = document.createElement("p");
    detail.textContent = step.detail;
    body.append(title, detail);
    if (step.view) {
      const action = accountButton(step.action || "Open", () => showView(step.view));
      action.classList.add("onboarding-action");
      body.append(action);
    }
    card.append(number, body);
    els.onboardingSteps.append(card);
  });
}

function onboardingGuideForRole(role) {
  const normalized = String(role || "member").toLowerCase();
  if (normalized === "admin") {
    return {
      title: "Admin setup guide",
      subtitle: "Use this path to keep the server clean, searchable, and ready for users.",
      steps: [
        { title: "Check server settings", detail: "Set signup mode, report emails, version text, announcements, and the public app labels.", view: "admin", action: "Open Admin" },
        { title: "Review account requests", detail: "Approve, decline, or search accounts. Use the grade filter to find students by grade fast.", view: "admin", action: "Manage accounts" },
        { title: "Post announcements", detail: "Send dashboard announcements to everyone or a specific room from the Admin panel.", view: "admin", action: "Announcements" },
        { title: "Control features", detail: "Hide tabs, lock tools, apply paywalls, and allow specific users access when needed.", view: "admin", action: "Feature controls" },
        { title: "Back up before big changes", detail: "Use Backups before resetting rooms, wiping logs, or changing major settings.", view: "admin", action: "Backups" },
      ],
    };
  }
  if (normalized === "hmd" || normalized === "dev") {
    return {
      title: "HMD/dev guide",
      subtitle: "System tools, metrics, bots, plugins, storage, and recovery controls.",
      steps: [
        { title: "Open HMD", detail: "Use HMD for metrics, database counts, storage status, localhost tools, bots, plugins, and emergency controls.", view: "hmd", action: "Open HMD" },
        { title: "Check storage and backups", detail: "Confirm uploads and data are using the intended storage folder before deploys.", view: "hmd", action: "Storage tools" },
        { title: "Review automod", detail: "Tune spam windows and muted words from HMD/Admin moderation controls.", view: "hmd", action: "Automod" },
        { title: "Use owner Admin for people", detail: "Account grade, role, bans, feature visibility, and announcements are managed from the owner Admin account." },
      ],
    };
  }
  if (normalized === "moderator") {
    return {
      title: "Moderator guide",
      subtitle: "Help keep chats organized and safe.",
      steps: [
        { title: "Complete your profile", detail: "Add name, grade/staff status, profile picture, and status so people know who you are.", view: "profile", action: "Edit profile" },
        { title: "Use rooms and messages", detail: "Switch rooms, read announcements, and keep public chats on topic.", view: "messages", action: "Open messages" },
        { title: "Use DMs carefully", detail: "Create DMs or group chats with accepted friends, send files, links, and call when available.", view: "dms", action: "Open DMs" },
        { title: "Review reports if enabled", detail: "If the owner admin gives moderation tools, use the available reports/logs area to mark issues reviewed." },
        { title: "Share a document", detail: "Save a Google or Canva link in Files, or paste it into a message.", view: "files", action: "Files" },
      ],
    };
  }
  return {
    title: "Member guide",
    subtitle: "Start here if you are using Inner for chats, files, friends, and docs.",
    steps: [
      { title: "Set up your profile", detail: "Add display name, grade, status, profile picture, and theme.", view: "profile", action: "Edit profile" },
      { title: "Add friends", detail: "Same-grade users show by default. Search exact username to find someone outside your grade.", view: "friends", action: "Find friends" },
      { title: "Use messages and DMs", detail: "Use Messages for rooms and DMs for private or group conversations with accepted friends.", view: "messages", action: "Open messages" },
      { title: "Upload and share files", detail: "Use Files for photos, videos, audio, and documents. Turn on Private if only you and admins should see it.", view: "files", action: "Open files" },
      { title: "Write study notes", detail: "Open Notes to write a note or generate a draft from a file.", view: "notes", action: "Notes" },
    ],
  };
}

function onboardingStorageKey() {
  const username = state.user ? state.user.username : "guest";
  const role = state.user ? state.user.role : "member";
  return `inner:onboarding:v1:${username}:${role}`;
}

function onboardingDismissed() {
  try {
    return localStorage.getItem(onboardingStorageKey()) === "dismissed";
  } catch (error) {
    return false;
  }
}

function dismissOnboarding() {
  try {
    localStorage.setItem(onboardingStorageKey(), "dismissed");
  } catch (error) {
    // Onboarding still works without local storage.
  }
  renderOnboarding();
}

function showOnboarding() {
  try {
    localStorage.removeItem(onboardingStorageKey());
  } catch (error) {
    // Onboarding still works without local storage.
  }
  renderOnboarding();
}

function setSidebarButtonIcon(open) {
  if (!els.sidebarToggleButton) return;
  els.sidebarToggleButton.replaceChildren();
  const wrap = document.createElement("span");
  wrap.className = open ? "hamburger-lines is-open" : "hamburger-lines";
  wrap.setAttribute("aria-hidden", "true");
  wrap.append(document.createElement("span"), document.createElement("span"), document.createElement("span"));
  els.sidebarToggleButton.append(wrap);
}

function toggleSidebar() {
  if (!els.appView) return;
  const phoneMode = window.matchMedia("(max-width: 920px)").matches;
  if (phoneMode) {
    const open = !els.appView.classList.contains("sidebar-open");
    els.appView.classList.toggle("sidebar-open", open);
    els.appView.classList.remove("sidebar-closed");
    if (els.sidebarBackdrop) els.sidebarBackdrop.classList.toggle("hidden", !open);
    setSidebarButtonIcon(open);
    if (els.sidebarToggleButton) {
      els.sidebarToggleButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      els.sidebarToggleButton.setAttribute("aria-expanded", String(open));
    }
    return;
  }
  const closed = !els.appView.classList.contains("sidebar-closed");
  els.appView.classList.toggle("sidebar-closed", closed);
  els.appView.classList.remove("sidebar-open");
  if (els.sidebarBackdrop) els.sidebarBackdrop.classList.add("hidden");
  setSidebarButtonIcon(!closed);
  if (els.sidebarToggleButton) {
    els.sidebarToggleButton.setAttribute("aria-label", closed ? "Open navigation" : "Close navigation");
    els.sidebarToggleButton.setAttribute("aria-expanded", String(!closed));
  }
}

function closeSidebar() {
  if (!els.appView) return;
  els.appView.classList.remove("sidebar-open");
  if (els.sidebarBackdrop) els.sidebarBackdrop.classList.add("hidden");
  setSidebarButtonIcon(false);
  if (els.sidebarToggleButton) {
    els.sidebarToggleButton.setAttribute("aria-label", "Open navigation");
    els.sidebarToggleButton.setAttribute("aria-expanded", "false");
  }
}

function yearlyGradeReminder() {
  if (!state.user) return "";
  const profile = state.profiles[state.user.username] || {};
  const now = new Date();
  const augustFirst = new Date(now.getFullYear(), 7, 1);
  if (now < augustFirst) return "";
  const updatedAt = Date.parse(profile.gradeUpdatedAt || state.user.gradeUpdatedAt || "");
  if (Number.isFinite(updatedAt) && updatedAt >= augustFirst.getTime()) return "";
  return "Every August 1, confirm your grade in Profile so friends, rooms, and admin filters stay current.";
}

function requiredProfileUpdateReminder() {
  if (!state.user || !state.settings.requireProfileUpdate) return "";
  const missing = profileUpdateMissingFields();
  if (!missing.length) return "";
  return `Admin requested updated ${missing.join(", ")}. Open Profile and save your latest details.`;
}

function profileUpdateGateActive() {
  if (!state.user || isOwner() || !state.settings.requireProfileUpdate) return false;
  return profileUpdateMissingFields().length > 0;
}

function profileUpdateMissingFields() {
  if (!state.user) return [];
  const profile = state.profiles[state.user.username] || {};
  const missing = [];
  const augustFirst = latestAugustFirst();
  const triggerAt = Date.parse(state.settings.profileUpdateRequestedAt || "");
  const cutoff = Math.max(
    Number.isFinite(triggerAt) ? triggerAt : 0,
    augustFirst ? augustFirst.getTime() : 0
  );
  const gradeUpdatedAt = Date.parse(profile.gradeUpdatedAt || state.user.gradeUpdatedAt || "");
  const contactUpdatedAt = Date.parse(profile.contactUpdatedAt || state.user.contactUpdatedAt || "");
  if (!normalizeClientGrade(profile.grade || state.user.grade || "") || (cutoff && (!Number.isFinite(gradeUpdatedAt) || gradeUpdatedAt < cutoff))) {
    missing.push("grade/class");
  }
  if (!String(state.user.email || "").trim()) missing.push("email");
  if (!String(state.user.phone || "").trim()) missing.push("phone");
  if (cutoff && (!Number.isFinite(contactUpdatedAt) || contactUpdatedAt < cutoff)) missing.push("contact confirmation");
  return [...new Set(missing)];
}

function latestAugustFirst() {
  const now = new Date();
  const augustFirst = new Date(now.getFullYear(), 7, 1);
  if (now < augustFirst) return null;
  return augustFirst;
}

function renderDashboardAnnouncements() {
  if (!els.dashboardAnnouncementList) return;
  els.dashboardAnnouncementList.replaceChildren();
  const custom = state.settings.customizations || {};
  if (custom.updateTitle || custom.updateNote || custom.versionLabel) {
    els.dashboardAnnouncementList.append(adminCard(
      custom.updateTitle || "Update",
      custom.versionLabel || "Latest",
      [
        custom.updateNote || "No update notes added yet.",
        custom.updatedAt ? `Updated ${formatDate(custom.updatedAt)}${custom.updatedBy ? ` by ${custom.updatedBy}` : ""}` : "",
      ]
    ));
  }
  const items = (state.announcements || []).slice(0, 5);
  if (!items.length && !els.dashboardAnnouncementList.children.length) {
    els.dashboardAnnouncementList.append(emptyBlock("No announcements yet"));
    return;
  }
  items.forEach((announcement) => {
    const card = announcementCard(announcement);
    if (announcement.scope === "room" && announcement.roomId) {
      const actions = document.createElement("div");
      actions.className = "account-actions";
      actions.append(accountButton("Open room", () => {
        state.selectedRoomId = announcement.roomId;
        saveUiState();
        showView("messages");
        renderRooms();
        renderMessages();
      }));
      card.append(actions);
    }
    els.dashboardAnnouncementList.append(card);
  });
}

function renderAnnouncements() {
  if (!els.announcementForm) return;
  const admin = isOwner();
  els.announcementForm.classList.toggle("hidden", !admin);
  if (els.announcementList) els.announcementList.closest(".status-panel")?.classList.toggle("hidden", !admin);
  if (!admin) {
    renderDashboardAnnouncements();
    return;
  }

  const roomMode = els.announcementScope.value === "room";
  els.announcementRoomLabel.classList.toggle("hidden", !roomMode);
  const selectedAnnouncementRoom = els.announcementRoom.value;
  els.announcementRoom.replaceChildren(
    ...state.rooms.map((room) => {
      const option = document.createElement("option");
      option.value = room.id;
      option.textContent = room.name;
      return option;
    })
  );
  if (state.rooms.some((room) => room.id === selectedAnnouncementRoom)) els.announcementRoom.value = selectedAnnouncementRoom;
  else if (state.rooms[0]) els.announcementRoom.value = state.rooms[0].id;
  window.refreshAnnouncementComposer?.();

  if (!els.announcementList) return;
  els.announcementList.replaceChildren();
  if (!state.announcements.length) {
    els.announcementList.append(emptyBlock("No announcements sent"));
    return;
  }
  state.announcements.forEach((announcement) => {
    const card = announcementCard(announcement);
    const actions = document.createElement("div");
    actions.className = "account-actions";
    actions.append(accountButton("Delete", () => deleteAnnouncement(announcement.id)));
    card.append(actions);
    els.announcementList.append(card);
  });
}

function announcementCard(announcement) {
  return adminCard(announcement.title || "Announcement", announcement.scope === "people" ? "Specific people" : announcement.scope === "room" ? `Room: ${announcement.roomName || announcement.roomId}` : "Whole school", [
    announcement.message || "",
    `By ${announcement.createdBy || "admin"} at ${formatDate(announcement.createdAt)}`,
  ]);
}

function renderRooms() {
  if (!state.rooms.some((room) => room.id === "main")) {
    state.rooms.unshift({ id: "main", name: "Main" });
  }
  const visibleRooms = state.rooms.filter((room) => canAccessVisibleRoom(room));
  if (!visibleRooms.some((room) => room.id === state.selectedRoomId)) state.selectedRoomId = "main";

  els.roomSelect.replaceChildren(
    ...visibleRooms.map((room) => {
      const option = document.createElement("option");
      option.value = room.id;
      const icon = room.icon ? `${room.icon} ` : "";
      option.textContent = `${icon}${room.name}${room.inviteOnly ? " (invite)" : ""}`;
      return option;
    })
  );
  els.roomSelect.value = state.selectedRoomId;
  if (els.fileReleaseRoom) {
    const previous = els.fileReleaseRoom.value;
    els.fileReleaseRoom.replaceChildren(
      optionNode("", "Everyone"),
      ...visibleRooms.map((room) => optionNode(room.id, room.name))
    );
    if ([...els.fileReleaseRoom.options].some((option) => option.value === previous)) {
      els.fileReleaseRoom.value = previous;
    }
  }
}

function canAccessVisibleRoom(room) {
  if (!room || !state.user) return false;
  if (room.id === "main" || isModerator()) return true;
  if (room.classGrade) return window.ConnectifiGrades.gradeSelectionMatches(room.classGrade, state.user.grade);
  if (!room.private && !room.inviteOnly && !room.requiresPassword) return true;
  return Array.isArray(room.allowedUsers) && room.allowedUsers.includes(state.user.username);
}

function renderMessages() {
  return renderWithFocusPreserved(renderMessagesInner);
}

function renderSecretMessages() {
  if (!els.secretView || !els.secretMessageList) return;
  const enabled = secretMessagingEnabled();
  els.secretView.classList.toggle("hidden", !enabled);
  if (els.secretNavButton) setNavVisibility(els.secretNavButton, enabled);
  if (!enabled) return;
  els.secretState.textContent = "Messages for approved members";
  const shouldStick =
    els.secretMessageList.scrollTop + els.secretMessageList.clientHeight >= els.secretMessageList.scrollHeight - 24;
  const scrollOffset = els.secretMessageList.scrollHeight - els.secretMessageList.scrollTop;
  els.secretMessageList.replaceChildren();
  const secretFeed = [
    ...state.secretMessages.map((message) => ({ ...message, secretKind: "message" })),
    ...state.secretDms.map((message) => ({ ...message, secretKind: "dm" })),
  ].sort((left, right) => Date.parse(left.createdAt || 0) - Date.parse(right.createdAt || 0));
  if (!secretFeed.length) {
    els.secretMessageList.append(emptyBlock("No secret messages yet"));
  } else {
    secretFeed.forEach((message) => {
      const item = document.createElement("article");
      item.className = `message ${message.user === state.user.username ? "mine" : ""}`;
      const meta = document.createElement("div");
      meta.className = "message-meta";
      meta.append(textNode(message.secretKind === "dm" ? `Secret DM: ${message.from} to ${message.to}` : message.user), textNode(formatDate(message.createdAt)));
      if (message.pinned) meta.append(textNode("Pinned"));
      if (isOwner() && message.sourceIp) meta.append(textNode(`From ${message.sourceIp}`));
      const body = document.createElement("div");
      body.className = "message-text";
      body.textContent = message.text || "";
      item.append(meta, body);
      appendMessageAttachment(item, message.attachment);
      els.secretMessageList.append(item);
    });
  }
  requestAnimationFrame(() => {
    if (shouldStick) scrollToBottom(els.secretMessageList);
    else els.secretMessageList.scrollTop = Math.max(0, els.secretMessageList.scrollHeight - scrollOffset);
  });
}

function renderMessagesInner() {
  const room = state.rooms.find((entry) => entry.id === state.selectedRoomId) || { id: "main", name: "Main" };
  const visibleMessages = state.messages.filter((message) => (message.roomId || "main") === room.id);
  const locked = featureLock("messages") || (room.id !== "main" ? featureLock("rooms") : null);
  els.messageState.textContent = locked
    ? `${room.name} paused until ${formatDate(locked.disabledUntil)}`
    : state.settings.serverEnabled
      ? room.name
      : "Room paused";
  const shouldStick =
    els.messageList.scrollTop + els.messageList.clientHeight >= els.messageList.scrollHeight - 24;
  const scrollOffset = els.messageList.scrollHeight - els.messageList.scrollTop;
  els.messageList.replaceChildren();

  if (!visibleMessages.length) {
    els.messageList.append(emptyBlock("No messages yet"));
  } else {
    visibleMessages.forEach((message) => {
      const item = document.createElement("article");
      item.className = `message ${message.user === state.user.username ? "mine" : ""}`;

      const meta = document.createElement("div");
      meta.className = "message-meta";
      meta.append(textNode(message.user), textNode(formatDate(message.createdAt)));
      if (message.editedAt) meta.append(textNode("edited"));
      if (message.status) meta.append(textNode(message.status));
      if (message.pinned) meta.append(textNode("Pinned"));
      if (isOwner()) {
        meta.append(textNode(`From ${message.sourceIp || "unknown"}`));
      }

      const body = document.createElement("div");
      body.className = "message-text";
      body.textContent = message.text;

      item.append(meta, body);
      appendMessageAttachment(item, message.attachment);
      const disclosure = document.createElement("details");
      disclosure.className = "room-message-actions";
      const summary = document.createElement("summary");
      summary.textContent = "Actions";
      summary.setAttribute("aria-label", "Message actions");
      const actions = document.createElement("div");
      actions.className = "message-actions";
      const reactions = document.createElement("div");
      reactions.className = "room-message-reactions";
      for (const reaction of ["like", "heart", "laugh", "helpful", "funny", "supportive"]) {
        const users = message.reactions?.[reaction];
        const count = Array.isArray(users) ? users.length : 0;
        const reactionButton = document.createElement("button");
        reactionButton.className = "ghost-light-button compact-button";
        reactionButton.type = "button";
        reactionButton.textContent = count ? reaction + " " + count : reaction;
        reactionButton.setAttribute("aria-pressed", String(Boolean(count && users.includes(state.user.username))));
        reactionButton.addEventListener("click", () => reactMessage(message.id, reaction));
        (count ? reactions : actions).append(reactionButton);
      }
      if (!message.local) {
        const pinButton = document.createElement("button");
        pinButton.className = "ghost-light-button compact-button";
        pinButton.type = "button";
        pinButton.textContent = message.pinned ? "Unpin" : "Pin";
        pinButton.title = "Pin or unpin for everyone in this room";
        pinButton.addEventListener("click", () => setMessagePin(message.id, !message.pinned));
        actions.append(pinButton);
      }
      const replyButton = document.createElement("button");
      replyButton.className = "ghost-light-button compact-button";
      replyButton.type = "button";
      replyButton.textContent = "Reply";
      replyButton.addEventListener("click", () => {
        state.replyToMessage = message;
        els.messageInput.placeholder = `Reply to ${message.user}`;
        focusWithoutJump(els.messageInput);
      });
      actions.append(replyButton);
      if (message.user === state.user.username && !message.local) {
        const editButton = document.createElement("button");
        editButton.className = "ghost-light-button compact-button";
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editMessage(message.id, message.text));
        actions.append(editButton);
      }
      if (message.status === "failed" && message.localId) {
        const retryButton = document.createElement("button");
        retryButton.className = "ghost-light-button compact-button";
        retryButton.type = "button";
        retryButton.textContent = "Retry";
        retryButton.addEventListener("click", () => retryPending(message.localId));
        actions.append(retryButton);
      }
      if (message.user !== state.user.username) {
        const reportButton = document.createElement("button");
        reportButton.className = "ghost-light-button compact-button";
        reportButton.type = "button";
        reportButton.textContent = "Report";
        reportButton.addEventListener("click", () => reportMessage(message.id));
        actions.append(reportButton);
      }
      if (isOwner()) {
        const deleteButton = document.createElement("button");
        deleteButton.className = "ghost-light-button compact-button";
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteMessage(message.id));
        actions.append(deleteButton);
      }
      disclosure.append(summary, actions);
      if (reactions.childElementCount) item.append(reactions);
      item.append(disclosure);
      const receipt = readReceiptText("messages", room.id, message);
      if (receipt) {
        const seen = document.createElement("small");
        seen.className = "read-receipt";
        seen.textContent = receipt;
        item.append(seen);
      }
      els.messageList.append(item);
    });
  }

  const restored = restoreScrollPosition("messages", room.id, els.messageList);
  if (!restored && shouldStick) {
    scrollToBottom(els.messageList);
  } else if (!restored) {
    els.messageList.scrollTop = Math.max(0, els.messageList.scrollHeight - scrollOffset);
  }
  updateJumpButton(els.messageList, els.messageJumpBottomButton);
  markReadSoon("messages", room.id);
}

async function unlockRoomIfNeeded(roomId) {
  const room = state.rooms.find((entry) => entry.id === roomId);
  if (!room || !room.requiresPassword || isModerator()) return true;
  const password = window.prompt(`Password for ${room.name}`);
  if (!password) {
    state.selectedRoomId = "main";
    renderRooms();
    return false;
  }
  try {
    const data = await api("/api/rooms/unlock", {
      method: "POST",
      json: { roomId, password },
    });
    state.rooms = data.rooms || state.rooms;
    notify(`Unlocked ${room.name}`);
    renderRooms();
    return true;
  } catch (error) {
    notify(error.message);
    state.selectedRoomId = "main";
    renderRooms();
    return false;
  }
}

function renderDms() {
  return renderWithFocusPreserved(renderDmsInner);
}

function renderDmsInner() {
  const people = dmPeople();
  if (!state.selectedDmUser && people.length) state.selectedDmUser = people[0].value;
  if (state.selectedDmUser && !people.some((person) => person.value === state.selectedDmUser)) {
    state.selectedDmUser = people[0] ? people[0].value : "";
  }

  els.dmPeerSelect.replaceChildren(
    ...people.map((person) => {
      const option = document.createElement("option");
      option.value = person.value;
      option.textContent = person.label;
      return option;
    })
  );
  els.dmPeerSelect.value = state.selectedDmUser;
  if (!people.length) {
    const empty = document.createElement('option');
    empty.value = ''; empty.textContent = 'No chats yet. Add a friend to start.';
    els.dmPeerSelect.append(empty);
  }
  renderShareTargets();
  const activeGroup = selectedDmGroup();
  const canDeleteGroup = activeGroup && (isOwner() || activeGroup.createdBy === state.user.username);
  els.deleteDmGroupButton.classList.toggle("hidden", !activeGroup);
  els.deleteDmGroupButton.disabled = !canDeleteGroup;
  els.dmGroupMembers.replaceChildren();
  const groupCandidates = dmGroupCandidatePeople();
  if (!groupCandidates.length) {
    els.dmGroupMembers.append(emptyBlock("Accept friends first to create group DMs"));
  }
  groupCandidates
    .forEach((person) => {
      const label = document.createElement("label");
      label.className = "member-chip";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = person.username;
      const name = document.createElement("span");
      name.textContent = person.displayName || person.username;
      const role = document.createElement("small");
      role.textContent = person.role;
      label.append(input, name, role);
      els.dmGroupMembers.append(label);
    });

  const locked = featureLock("dms");
  els.dmState.textContent = locked
    ? `DMs paused until ${formatDate(locked.disabledUntil)}`
    : state.selectedDmUser
      ? "Private chat. Use Call, Video, or Share screen for this chat."
      : "Add an accepted friend, then choose a chat to message, call, start video, or share your screen.";
  const shouldStick = els.dmList.scrollTop + els.dmList.clientHeight >= els.dmList.scrollHeight - 24;
  const scrollOffset = els.dmList.scrollHeight - els.dmList.scrollTop;
  els.dmList.replaceChildren();

  if (!state.selectedDmUser) {
    els.dmList.append(emptyBlock("No accepted friends yet. Add a friend to start a private chat."));
    updateJumpButton(els.dmList, els.dmJumpBottomButton);
    renderDmCall();
    return;
  }

  const visible = state.dms.filter((dm) => dmBetween(dm, state.user.username, state.selectedDmUser));
  if (!visible.length) {
    els.dmList.append(emptyBlock("No messages yet. Say hello or start a call from the chat header."));
    updateJumpButton(els.dmList, els.dmJumpBottomButton);
    renderDmCall();
    return;
  }

  visible.forEach((dm) => {
    const bubble = renderMessageBubble({
      mine: dm.from === state.user.username,
      title: dmTitle(dm),
      text: dm.text,
      createdAt: dm.createdAt,
      sourceIp: dm.sourceIp,
      attachment: dm.attachment,
      onDelete: isOwner() ? () => deleteDm(dm.id) : null,
    });
    const receipt = readReceiptText(dm.groupId ? "group" : "dm", dm.groupId || directReceiptTarget(state.user.username, dm.from === state.user.username ? dm.to : dm.from), dm);
    if (receipt) {
      const seen = document.createElement("small");
      seen.className = "read-receipt";
      seen.textContent = receipt;
      bubble.append(seen);
    }
    if (dm.editedAt || dm.status) {
      const status = document.createElement("small");
      status.className = "read-receipt";
      status.textContent = [dm.editedAt ? "edited" : "", dm.status || ""].filter(Boolean).join(" / ");
      bubble.append(status);
    }
    if (dm.pinned) {
      const pinned = document.createElement("small");
      pinned.className = "read-receipt";
      pinned.textContent = "Pinned";
      bubble.append(pinned);
    }
    if (dm.from === state.user.username || dm.status === "failed" || !dm.local) {
      // renderMessageBubble may already have added the owner Delete action.
      // Keep every DM action in that same row so a second row cannot escape
      // the bubble when the conversation is constrained vertically.
      const extraActions = bubble.querySelector(".message-actions") || document.createElement("div");
      if (!extraActions.parentElement) {
        extraActions.className = "message-actions";
        bubble.append(extraActions);
      }
      if (dm.from === state.user.username && !dm.local) extraActions.append(accountButton("Edit", () => editDm(dm.id, dm.text)));
      if (dm.status === "failed" && dm.localId) extraActions.append(accountButton("Retry", () => retryPending(dm.localId)));
      if (!dm.local) {
        const pinButton = accountButton(dm.pinned ? "Unpin" : "Pin", () => setDmPin(dm.id, !dm.pinned));
        pinButton.title = "Pin or unpin for everyone in this conversation";
        extraActions.append(pinButton);
      }
    }
    els.dmList.append(bubble);
  });
  const restored = restoreScrollPosition(state.selectedDmUser.startsWith("group:") ? "group" : "dm", receiptTargetForCurrentDm(), els.dmList);
  if (!restored && shouldStick) {
    scrollToBottom(els.dmList);
  } else if (!restored) {
    els.dmList.scrollTop = Math.max(0, els.dmList.scrollHeight - scrollOffset);
  }
  updateJumpButton(els.dmList, els.dmJumpBottomButton);
  markReadSoon(state.selectedDmUser.startsWith("group:") ? "group" : "dm", receiptTargetForCurrentDm());
  renderDmCall();
}

function renderDmCall() {
  const incoming = state.loggedIn && state.user ? state.incomingCall : null;
  els.incomingCallBanner.classList.toggle("hidden", !incoming);
  els.incomingCallText.textContent = incoming ? `${incoming.fromUser || "Someone"} is calling` : "";
  if (!els.dmCallPanel || !state.user) return;
  const roomId = currentDmCallRoom();
  const hasSelection = Boolean(roomId);
  const inThisCall = Boolean(state.voiceStream && state.voiceRoomId === roomId);
  const sharingHere = Boolean(state.localStream && state.screenRoomId === roomId);
  const remoteShareHere = Boolean(state.remoteScreenStream && state.remoteScreenRoomId === roomId);
  const people = hasSelection ? selectedDmParticipants() : [];
  const online = Array.from(state.peers.values()).filter((peer) => people.includes(peer.username)).length;
  const callExpanded = Boolean(inThisCall || sharingHere || remoteShareHere);
  const screenCaptureAvailable = Boolean(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
  els.dmCallPanel.classList.toggle("call-expanded", callExpanded);
  if ("open" in els.dmCallPanel) els.dmCallPanel.open = callExpanded;

  const connectedState = sharingHere
    ? "screen sharing active"
    : remoteShareHere
      ? "screen share active"
      : inThisCall
        ? state.voiceVideoEnabled
          ? state.voiceCameraOff ? "video call connected, camera off" : "video call connected"
          : "voice call connected"
        : "ready";
  els.dmCallState.textContent = hasSelection
      ? `${currentDmCallLabel()} - ${online} online - ${connectedState}`
      : "Choose a DM or group to start a call";

  els.dmVoiceCallButton.disabled = !hasSelection || inThisCall || !featureAvailable("voice");
  els.dmVideoCallButton.disabled = !hasSelection || inThisCall || !featureAvailable("voice");
  els.dmShareScreenButton.disabled = !hasSelection || sharingHere || !featureAvailable("screen") || !screenCaptureAvailable;
  els.dmStopScreenButton.disabled = !sharingHere;
  els.dmLeaveCallButton.disabled = !inThisCall;
  els.dmStopScreenButton.classList.toggle("hidden", !sharingHere);
  els.dmLeaveCallButton.classList.toggle("hidden", !inThisCall);

  if (els.dmLocalCallPreview) {
    els.dmLocalCallPreview.srcObject = inThisCall ? state.voiceStream : null;
    els.dmLocalCallPreview.classList.toggle("hidden", !inThisCall || !state.voiceVideoEnabled);
    if (inThisCall) playMedia(els.dmLocalCallPreview);
  }
  if (els.dmScreenEmpty) {
    els.dmScreenEmpty.classList.toggle("hidden", remoteShareHere || sharingHere);
  }
  if (sharingHere && els.dmScreenVideo) {
    els.dmScreenVideo.srcObject = state.localStream;
    playMedia(els.dmScreenVideo);
  } else if (remoteShareHere && els.dmScreenVideo) {
    els.dmScreenVideo.srcObject = state.remoteScreenStream;
    playMedia(els.dmScreenVideo);
  } else if (!remoteShareHere && !sharingHere && els.dmScreenVideo) {
    els.dmScreenVideo.srcObject = null;
  }
}

const readReceiptTimers = new Map();
const lastReadReceiptSent = new Map();

function receiptKey(context, targetId) {
  return `${context}:${targetId || "main"}`;
}

function directReceiptTarget(userA, userB) {
  return [userA, userB].filter(Boolean).sort((a, b) => String(a).localeCompare(String(b))).join("|");
}

function receiptTargetForCurrentDm() {
  if (!state.selectedDmUser) return "";
  if (state.selectedDmUser.startsWith("group:")) return state.selectedDmUser.slice(6);
  return directReceiptTarget(state.user.username, state.selectedDmUser);
}

function readReceiptText(context, targetId, message) {
  const sender = message.user || message.from || "";
  if (!state.user || sender !== state.user.username) return "";
  const receipts = (state.readReceipts || {})[receiptKey(context, targetId)] || {};
  const seenBy = Object.entries(receipts)
    .filter(([username, seenAt]) => username !== state.user.username && Date.parse(seenAt) >= Date.parse(message.createdAt || 0))
    .map(([username]) => username)
    .slice(0, 4);
  if (!seenBy.length) return "";
  return `Seen by ${seenBy.join(", ")}`;
}

function markReadSoon(context, targetId) {
  if (!state.loggedIn || !targetId) return;
  const key = receiptKey(context, targetId);
  if (Date.now() - Number(lastReadReceiptSent.get(key) || 0) < 12000) return;
  clearTimeout(readReceiptTimers.get(key));
  readReceiptTimers.set(key, setTimeout(async () => {
    try {
      lastReadReceiptSent.set(key, Date.now());
      const data = await api("/api/read-receipts", {
        method: "POST",
        json: { context, targetId },
      });
      state.readReceipts = { ...(state.readReceipts || {}), ...(data.readReceipts || {}) };
    } catch (error) {
      // Read receipts are helpful, but messaging should never depend on them.
    }
  }, 500));
}

function scrollToBottom(container, smooth = false) {
  if (!container) return;
  container.scrollTo({ top: container.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  updateJumpButton(container, container === els.messageList ? els.messageJumpBottomButton : els.dmJumpBottomButton);
}

function focusWithoutJump(element) {
  if (!element || typeof element.focus !== "function") return;
  try {
    element.focus({ preventScroll: true });
  } catch (error) {
    element.focus();
  }
}

function scrollStorageKey(context, targetId) {
  return `innerScroll:${context}:${targetId || "main"}`;
}

function saveScrollPosition(context, targetId, container) {
  if (!container || !targetId) return;
  try {
    localStorage.setItem(scrollStorageKey(context, targetId), JSON.stringify({
      scrollTop: container.scrollTop,
      scrollHeight: container.scrollHeight,
      timestamp: Date.now(),
    }));
  } catch (error) {
    // Scroll restore is best effort.
  }
}

function restoreScrollPosition(context, targetId, container) {
  if (!container || !targetId) return false;
  const key = scrollStorageKey(context, targetId);
  if (state.restoredScrollKeys.has(key)) return false;
  state.restoredScrollKeys.add(key);
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (!saved || Date.now() - Number(saved.timestamp || 0) > 7 * 24 * 60 * 60 * 1000) return false;
    container.scrollTop = Math.max(0, Number(saved.scrollTop || 0) + (container.scrollHeight - Number(saved.scrollHeight || container.scrollHeight)));
    return true;
  } catch (error) {
    return false;
  }
}

function updateJumpButton(container, button) {
  if (!container || !button) return;
  const awayFromBottom = container.scrollTop + container.clientHeight < container.scrollHeight - 80;
  button.classList.toggle("hidden", !awayFromBottom);
}

function renderFriends() {
  window.renderConnections?.();
}

function renderFriendCandidates(candidates, search, grade) {
  if (!els.friendCandidateList) return;
  els.friendCandidateList.replaceChildren();
  if (!featureAvailable("friends")) {
    els.friendCandidateList.append(emptyBlock(lockMessage("friends")));
    return;
  }
  if (!candidates.length) {
    els.friendCandidateList.append(emptyBlock(search || grade ? "No addable people match this filter" : "No same-grade people available yet"));
    return;
  }
  candidates.slice(0, 24).forEach((person) => {
    const profile = state.profiles[person.username] || {};
    const card = adminCard(profile.displayName || person.displayName || person.username, friendGradeLabel(person), [
      person.username,
      profile.customStatus || person.status || "",
    ].filter(Boolean));
    const actions = document.createElement("div");
    actions.className = "account-actions";
    actions.append(accountButton("Add friend", () => sendFriendRequestTo(person.username)));
    card.append(actions);
    els.friendCandidateList.append(card);
  });
}

function renderFriendAlphabet() {
  if (!els.friendAlphaFilter) return;
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const counts = new Map();
  (state.friends.friends || []).forEach((friend) => {
    const profile = state.profiles[friend.username] || {};
    const label = String(profile.displayName || friend.username || "").trim();
    const letter = /^[a-z]/i.test(label) ? label[0].toUpperCase() : "#";
    counts.set(letter, (counts.get(letter) || 0) + 1);
  });
  els.friendAlphaFilter.replaceChildren();
  ["#", ...letters].forEach((letter) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.friendLetter = letter;
    button.textContent = counts.has(letter) ? `${letter} ${counts.get(letter)}` : letter;
    button.disabled = !counts.has(letter);
    button.className = state.friendAlphaFilter === letter ? "active" : "";
    els.friendAlphaFilter.append(button);
  });
}

function filteredFriendsForList() {
  const search = String(state.friendSearch || "").trim().toLowerCase();
  const letter = String(state.friendAlphaFilter || "").trim().toUpperCase();
  const friends = (state.friends.friends || []).slice().sort((a, b) => {
    const profileA = state.profiles[a.username] || {};
    const profileB = state.profiles[b.username] || {};
    return String(profileA.displayName || a.username).localeCompare(String(profileB.displayName || b.username));
  });
  if (search) {
    return friends.filter((friend) => {
      const profile = state.profiles[friend.username] || {};
      return [friend.username, profile.displayName, profile.email, friend.email]
        .some((value) => String(value || "").toLowerCase().includes(search));
    });
  }
  if (!letter) return [];
  return friends.filter((friend) => {
    const profile = state.profiles[friend.username] || {};
    const label = String(profile.displayName || friend.username || "").trim();
    const first = /^[a-z]/i.test(label) ? label[0].toUpperCase() : "#";
    return first === letter;
  });
}

function friendCandidatePeople() {
  const search = String(state.friendSearch || "").trim();
  const gradeFilter = String(state.friendGradeFilter || "").trim();
  const currentGrade = gradeOf(state.user);
  const people = state.friendCandidatesLoaded || search || gradeFilter ? state.friendCandidates : state.people;
  return (people || [])
    .filter((person) => {
      if (!person || !person.username || person.banned) return false;
      if (person.username === state.user.username) return false;
      if (isOwner()) return true;
      if (search || gradeFilter) return true;
      return window.ConnectifiGrades.sameGrade(currentGrade, gradeOf(person));
    })
    .sort((a, b) => String(a.displayName || a.username).localeCompare(String(b.displayName || b.username)));
}

async function loadFriendCandidates(options = {}) {
  state.friendSearchController?.abort();
  const controller = new AbortController();
  state.friendSearchController = controller;
  const generation = state.friendSearchGeneration = (state.friendSearchGeneration || 0) + 1;
  const identity = `${state.user?.username}:${state.csrfToken}`;
  const query = String(state.friendSearch || "").trim().replace(/^@/, "") || (state.friendGradeFilter ? `grade:${state.friendGradeFilter}` : "");
  state.friendCandidatesLoading = true;
  try {
    const data = await api(`/api/friends/candidates?q=${encodeURIComponent(query)}`, { signal: controller.signal });
    if (generation !== state.friendSearchGeneration || identity !== `${state.user?.username}:${state.csrfToken}`) return;
    state.friendCandidates = data.people || [];
    state.friendCandidatesLoaded = true;
    renderFriends();
  } catch (error) {
    if (error.name !== "AbortError" && generation === state.friendSearchGeneration && !options.silent) notify(error.message || "Could not search friends");
  } finally {
    if (generation === state.friendSearchGeneration) { state.friendCandidatesLoading = false; renderFriends(); }
  }
}

function searchFriendsByGrade() {
  const grade = els.friendGradeSearch ? els.friendGradeSearch.value : "";
  if (!grade) return notify("Choose a grade first");
  state.friendGradeFilter = grade;
  state.friendSearch = "";
  if (els.friendSearchInput) els.friendSearchInput.value = "";
  loadFriendCandidates();
}

function gradeOf(person) {
  const profile = person && state.profiles ? state.profiles[person.username] || {} : {};
  return String((person && person.grade) || profile.grade || "").trim().toLowerCase();
}

function friendGradeLabel(person) {
  const grade = gradeOf(person);
  return grade ? `grade ${grade}` : person.role || "member";
}

function renderProfile() {
  return renderWithFocusPreserved(renderProfileInner);
}

function renderProfileInner() {
  if (!els.profileForm || !state.user) return;
  globalThis.ConnectifiStudentContacts?.fill(state.user);
  const profile = state.profiles[state.user.username] || {};
  const customTheme = currentAppearanceDraft()?.customTheme || profile.customTheme || {};
  setInputIfNotFocused(els.profileDisplayName, profile.displayName || state.user.username);
  setInputIfNotFocused(els.profileAvatarUrl, profile.avatarUrl || "");
  setInputIfNotFocused(els.profileBannerUrl, profile.bannerUrl || "");
  setInputIfNotFocused(els.profileBadges, Array.isArray(profile.badges) ? profile.badges.join(", ") : "");
  setInputIfNotFocused(els.profileStatus, profile.invisible ? "invisible" : profile.status || "online");
  setInputIfNotFocused(els.profileCustomStatus, profile.customStatus || "");
  setInputIfNotFocused(els.profileGrade, profile.grade || state.user.grade || "");
  setInputIfNotFocused(els.profileEmail, state.user.email || "");
  setInputIfNotFocused(els.profilePhone, state.user.phone || "");
  const appearance = currentAppearanceDraft() || profile;
  setInputIfNotFocused(els.profileTheme, appearance.theme || "system");
  setInputIfNotFocused(els.profileVisualStyle, normalizeVisualStyle(appearance.visualStyle || "forest"));
  setInputIfNotFocused(els.profileThemeImageUrl, appearance.themeImageUrl || "");
  setInputIfNotFocused(els.profileThemeBg, safeColor(customTheme.bg, "#f7f7f4"));
  setInputIfNotFocused(els.profileThemeSurface, safeColor(customTheme.surface, "#ffffff"));
  setInputIfNotFocused(els.profileThemeInk, safeColor(customTheme.ink, "#151515"));
  setInputIfNotFocused(els.profileThemeAccent, safeColor(customTheme.accent, "#245c4f"));
  setInputIfNotFocused(els.profileBio, profile.bio || "");
  els.profileInvisible.checked = Boolean(profile.invisible);
  updateProfilePreview();
}

function currentAppearanceDraft() {
  return state.loggedIn && state.appearanceDraft?.identity === `${state.user?.username}:${state.csrfToken}` ? state.appearanceDraft : null;
}

let appearanceSaveQueue = Promise.resolve();

function saveAppearance() {
  const draft = currentAppearanceDraft();
  const username = state.user?.username;
  if (!draft || !username) return;
  draft.saveStatus = "Saving appearance…";
  updateProfilePreview();
  appearanceSaveQueue = appearanceSaveQueue.then(async () => {
    if (!state.loggedIn || draft.identity !== currentAppearanceDraft()?.identity) return;
    try {
      const { profile } = await api("/api/profile/appearance", {
        method: "POST",
        json: { theme: draft.theme, visualStyle: draft.visualStyle, themeImageUrl: draft.themeImageUrl, customTheme: draft.customTheme },
      });
      if (!state.loggedIn || draft.identity !== currentAppearanceDraft()?.identity) return;
      state.profiles = { ...state.profiles, [username]: profile };
      if (currentAppearanceDraft() === draft) {
        state.appearanceDraft = null;
        applyProfileTheme();
        updateProfilePreview();
        els.profileThemePhotoStatus.textContent = "Appearance saved.";
      }
    } catch (error) {
      if (currentAppearanceDraft() === draft) {
        draft.saveStatus = "Appearance couldn’t be saved. Change the setting again to retry, or use Save profile.";
        updateProfilePreview();
      }
    }
  });
}

function captureAppearanceDraft() {
  if (!state.loggedIn || !state.user) return;
  state.appearanceDraft = {
    identity: `${state.user.username}:${state.csrfToken}`,
    theme: els.profileTheme.value,
    visualStyle: els.profileVisualStyle.value,
    themeImageUrl: els.profileThemeImageUrl.value,
    customTheme: currentProfileThemeEditor(),
  };
}

function applyProfileTheme(themeOverride = "") {
  if (!state.loggedIn) {
    applyProfileThemeImage('');
    if (globalThis.ConnectifiLoginTheme?.restore()) return;
  } else globalThis.ConnectifiLoginTheme?.clear();
  const profile = state.loggedIn && state.user ? state.profiles[state.user.username] || {} : {};
  const appearance = currentAppearanceDraft() || profile;
  const custom = state.settings && state.settings.customizations ? state.settings.customizations : {};
  const adminTheme = normalizeThemeName(custom.globalTheme || "");
  const adminVisualStyle = custom.globalVisualStyle ? normalizeVisualStyle(custom.globalVisualStyle) : "";
  const theme = adminTheme || themeOverride || appearance.theme || "system";
  const normalized = ["connectifi", "dark", "bd-somani", "midnight", "ocean", "forest", "rose", "slate", "glass", "custom"].includes(theme) ? theme : "";
  document.body.dataset.theme = normalized;
  const editorTheme = !adminTheme && currentAppearanceDraft() && els.profileThemeBg && els.profileTheme && els.profileTheme.value === "custom" ? currentProfileThemeEditor() : null;
  applyCustomThemeVariables(normalized === "custom" ? editorTheme || appearance.customTheme : null);
  applyProfileVisualStyle(adminVisualStyle || appearance.visualStyle || "forest");
  applyProfileThemeImage(state.loggedIn ? appearance.themeImageUrl || "" : "");
  syncThemeContrast();
  if (state.loggedIn && !currentAppearanceDraft()) globalThis.ConnectifiLoginTheme?.remember(appearance.themeImageUrl || "");
}

function applyProfileVisualStyle(styleOverride = "") {
  const style = normalizeVisualStyle(styleOverride);
  document.body.dataset.visualStyle = style;
}

function applyProfileThemeImage(imageUrl = "") {
  const root = document.documentElement;
  const image = cssUrl(imageUrl);
  if (image) {
    root.style.setProperty("--account-theme-image", `url("${image}")`);
    document.body.dataset.themeImage = "true";
  } else {
    root.style.removeProperty("--account-theme-image");
    delete document.body.dataset.themeImage;
  }
}

function normalizeThemeName(value) {
  const theme = String(value || "").trim().toLowerCase();
  return ["system", "connectifi", "dark", "bd-somani", "midnight", "ocean", "forest", "rose", "slate", "glass", "custom"].includes(theme) ? theme : "";
}

function updateProfilePreview() {
  if (!els.profilePreview) return;
  const displayName = (els.profileDisplayName && els.profileDisplayName.value.trim()) || (state.user && state.user.username) || "User";
  const avatarUrl = els.profileAvatarUrl ? els.profileAvatarUrl.value.trim() : "";
  const bannerUrl = els.profileBannerUrl ? els.profileBannerUrl.value.trim() : "";
  const themeImageUrl = els.profileThemeImageUrl ? els.profileThemeImageUrl.value.trim() : "";
  const status = els.profileStatus ? els.profileStatus.value : "online";
  const customStatus = els.profileCustomStatus ? els.profileCustomStatus.value.trim() : "";
  const customTheme = currentProfileThemeEditor();
  els.profilePreviewName.textContent = displayName;
  els.profilePreviewStatus.textContent = customStatus || status;
  els.profilePreviewAvatar.textContent = avatarUrl ? "" : displayName.slice(0, 1).toUpperCase();
  els.profilePreviewAvatar.style.backgroundImage = avatarUrl ? `url("${cssUrl(avatarUrl)}")` : "";
  els.profilePreviewBanner.style.backgroundImage = bannerUrl ? `url("${cssUrl(bannerUrl)}")` : themeImageUrl ? `url("${cssUrl(themeImageUrl)}")` : "";
  els.profilePreview.style.setProperty("--preview-accent", customTheme.accent || "#245c4f");
  els.customThemeFields.classList.toggle("hidden", els.profileTheme.value !== "custom");
  if (els.profileThemePhotoPreview) {
    els.profileThemePhotoPreview.hidden = !themeImageUrl;
    if (themeImageUrl) els.profileThemePhotoPreview.src = themeImageUrl;
    else els.profileThemePhotoPreview.removeAttribute("src");
  }
  if (els.profileThemePhotoStatus) {
    const draft = currentAppearanceDraft();
    const nextStatus = draft?.saveStatus || (draft ? "Preview updated." : "");
    if (draft || els.profileThemePhotoStatus.textContent !== "Appearance saved.") {
      els.profileThemePhotoStatus.textContent = nextStatus;
    }
  }
  if (els.profilePhotoColoursButton) els.profilePhotoColoursButton.disabled = !themeImageUrl;
  if (els.profileTheme.value === "custom") applyCustomThemeVariables(customTheme);
}

function normalizeVisualStyle(value) {
  const style = String(value || "forest").trim().toLowerCase();
  return ["forest", "ocean", "mountains", "space", "city", "abstract", "nature"].includes(style) ? style : "forest";
}

function normalizeScheduleTime(value) {
  const time = String(value || "").trim();
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : "";
}

function normalizeScheduleDays(days) {
  const allowed = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  const selected = Array.isArray(days) ? days : [];
  return allowed.filter((day) => selected.includes(day));
}

function formatScheduleTime(time) {
  const [hourText, minuteText] = String(time || "").split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return time || "";
  const suffix = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${String(minute).padStart(2, "0")} ${suffix}`;
}

function dayLabel(day) {
  return ({ mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" })[day] || day;
}

async function handleProfileAvatarFile() {
  const file = els.profileAvatarFile && els.profileAvatarFile.files ? els.profileAvatarFile.files[0] : null;
  if (!file) return;
  if (!String(file.type || "").startsWith("image/")) {
    els.profileAvatarFile.value = "";
    return notify("Choose an image file for your profile photo");
  }
  if (file.size > 750 * 1024) {
    els.profileAvatarFile.value = "";
    return notify("Profile photo must be under 750 KB");
  }
  try {
    const dataUrl = await fileToDataUrl(file);
    if (els.profileAvatarUrl) els.profileAvatarUrl.value = dataUrl;
    updateProfilePreview();
  } catch (error) {
    notify("Could not read that profile photo");
  }
}

function clearProfileAvatar() {
  if (els.profileAvatarFile) els.profileAvatarFile.value = "";
  if (els.profileAvatarUrl) els.profileAvatarUrl.value = "";
  updateProfilePreview();
}

async function handleProfileThemeImageFile() {
  const file = els.profileThemeImageFile && els.profileThemeImageFile.files ? els.profileThemeImageFile.files[0] : null;
  if (!file) return;
  if (!String(file.type || "").match(/^image\/(png|jpe?g|webp|gif)$/i)) {
    els.profileThemeImageFile.value = "";
    return notify("Choose a PNG, JPG, WebP, or GIF for the theme image");
  }
  if (file.size > 12 * 1024 * 1024) {
    els.profileThemeImageFile.value = "";
    return notify("Choose a photo under 12 MB");
  }
  const identity = `${state.user?.username}:${state.csrfToken}`;
  try {
    if (els.profileThemePhotoStatus) els.profileThemePhotoStatus.textContent = "Preparing your photo…";
    const dataUrl = await prepareThemePhoto(file);
    if (!state.loggedIn || identity !== `${state.user?.username}:${state.csrfToken}` || els.profileThemeImageFile.files?.[0] !== file) return;
    if (els.profileThemeImageUrl) els.profileThemeImageUrl.value = dataUrl;
    captureAppearanceDraft();
    applyProfileTheme();
    updateProfilePreview();
    saveAppearance();
  } catch (error) {
    if (identity === `${state.user?.username}:${state.csrfToken}`) {
      notify(error.message || "Could not read that photo");
      updateProfilePreview();
    }
  }
}

function setPhotoPaletteEditor(palette) {
  els.profileTheme.value = 'custom';
  for (const [key, id] of Object.entries({ bg: 'profileThemeBg', surface: 'profileThemeSurface', ink: 'profileThemeInk', accent: 'profileThemeAccent' })) els[id].value = palette[key];
}

async function useProfilePhotoColours() {
  const source = els.profileThemeImageUrl.value, identity = `${state.user?.username}:${state.csrfToken}`;
  if (!source) return notify('Choose a background photo first');
  els.profilePhotoColoursButton.disabled = true;
  try {
    const palette = await window.ConnectifiPhotoPalette.fromImage(source);
    if (!state.loggedIn || identity !== `${state.user?.username}:${state.csrfToken}` || els.profileThemeImageUrl.value !== source) return;
    setPhotoPaletteEditor(palette);
    captureAppearanceDraft();
    applyProfileTheme();
    updateProfilePreview();
    saveAppearance();
  } catch (error) { if (identity === `${state.user?.username}:${state.csrfToken}`) notify(error.message); }
  finally { els.profilePhotoColoursButton.disabled = !els.profileThemeImageUrl.value; }
}

async function prepareThemePhoto(file) {
  const original = await fileToDataUrl(file);
  const image = await new Promise((resolve, reject) => {
    const photo = new Image();
    photo.onload = () => resolve(photo);
    photo.onerror = () => reject(new Error("This image could not be opened. Try a JPG, PNG or WebP photo."));
    photo.src = original;
  });
  if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 40_000_000) throw new Error("Choose a photo smaller than 40 megapixels");
  if (file.size <= 700 * 1024) return original;
  if (file.type === "image/gif") throw new Error("Animated GIF backgrounds must be under 700 KB. Try a photo instead.");
  const canvas = document.createElement("canvas");
  for (let attempt = 0; attempt < 6; attempt++) {
    const scale = Math.min(1, (attempt < 3 ? 1600 : 1200) / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL("image/webp", 0.84 - (attempt % 3) * 0.16);
    if (data.length <= 950000) return data;
  }
  throw new Error("This photo is still too large after resizing. Try a smaller photo.");
}

function clearProfileThemeImage() {
  if (els.profileThemeImageFile) els.profileThemeImageFile.value = "";
  if (els.profileThemeImageUrl) els.profileThemeImageUrl.value = "";
  captureAppearanceDraft();
  applyProfileTheme();
  updateProfilePreview();
  saveAppearance();
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("File read failed"));
    reader.readAsDataURL(file);
  });
}

function currentProfileThemeEditor() {
  return {
    bg: els.profileThemeBg ? els.profileThemeBg.value : "#f7f7f4",
    surface: els.profileThemeSurface ? els.profileThemeSurface.value : "#ffffff",
    ink: els.profileThemeInk ? els.profileThemeInk.value : "#151515",
    accent: els.profileThemeAccent ? els.profileThemeAccent.value : "#245c4f",
  };
}

function applyCustomThemeVariables(customTheme) {
  const root = document.documentElement;
  ["--custom-bg", "--custom-surface", "--custom-ink", "--custom-accent", "--custom-accent-soft", "--custom-line", "--custom-muted", "--custom-surface-muted"].forEach((name) => {
    root.style.removeProperty(name);
  });
  if (!customTheme) return;
  const bg = safeColor(customTheme.bg, "#f7f7f4");
  const surface = safeColor(customTheme.surface, "#ffffff");
  const preferredInk = safeColor(customTheme.ink, "#151515");
  const ink = themeContrastRatio(preferredInk, surface) >= 4.5 ? preferredInk : themeForeground(surface);
  const accent = safeColor(customTheme.accent, "#245c4f");
  root.style.setProperty("--custom-bg", bg);
  root.style.setProperty("--custom-surface", surface);
  root.style.setProperty("--custom-ink", ink);
  root.style.setProperty("--custom-accent", accent);
  root.style.setProperty("--custom-accent-soft", `${accent}24`);
  root.style.setProperty("--custom-line", `${ink}26`);
  root.style.setProperty("--custom-muted", `${ink}aa`);
  root.style.setProperty("--custom-surface-muted", `${surface}dd`);
  syncThemeContrast();
}

function themeLuminance(value) {
  if (!/^#[0-9a-f]{6}$/i.test(value)) return null;
  const rgb = [1, 3, 5].map((offset) => parseInt(value.slice(offset, offset + 2), 16) / 255)
    .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}

function themeContrastRatio(left, right) {
  const a = themeLuminance(left), b = themeLuminance(right);
  return a === null || b === null ? 1 : (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function themeForeground(background) {
  return themeContrastRatio("#ffffff", background) >= themeContrastRatio("#000000", background) ? "#ffffff" : "#000000";
}

function syncThemeContrast() {
  const body = document.body, colors = getComputedStyle(body);
  const accent = colors.getPropertyValue("--accent").trim();
  const surface = colors.getPropertyValue("--surface").trim();
  const bg = colors.getPropertyValue("--bg").trim();
  body.style.setProperty("--on-accent", themeForeground(accent));
  body.dataset.colorMode = (themeLuminance(surface) ?? themeLuminance(bg) ?? 1) < 0.18 ? "dark" : "light";
  const chromeColor = document.querySelector('meta[name="theme-color"]');
  if (chromeColor && themeLuminance(bg) !== null) chromeColor.content = bg;
}

function safeColor(value, fallback) {
  return /^#[0-9a-f]{6}$/i.test(String(value || "")) ? String(value) : fallback;
}

function cssUrl(value) {
  return String(value || "").replace(/["\\\n\r]/g, "");
}

function applyCustomizations() {
  const custom = state.settings.customizations || {};
  const appName = custom.appName || state.settings.roomName || "Connectifi";
  if (els.roomName) els.roomName.textContent = appName;
  document.title = appName;
  renderConnectionStatus();
  if (els.siteNotice) {
    els.siteNotice.textContent = custom.notice || "";
    els.siteNotice.classList.toggle("hidden", !custom.notice);
  }
  if (/^#[0-9a-f]{6}$/i.test(custom.accent || "")) {
    document.documentElement.style.setProperty("--accent", custom.accent);
    document.documentElement.style.setProperty("--accent-soft", `${custom.accent}22`);
  } else {
    document.documentElement.style.removeProperty("--accent");
    document.documentElement.style.removeProperty("--accent-soft");
  }
  document.body.dataset.density = custom.density === "compact" ? "compact" : "comfortable";
  document.body.dataset.rounded = custom.rounded === false ? "off" : "on";
  let style = document.getElementById("quickCustomStyle");
  if (!style) {
    style = document.createElement("style");
    style.id = "quickCustomStyle";
    document.head.append(style);
  }
  style.textContent = custom.customCss || "";
  applyProfileTheme();
}

function renderDocs() {
  if (!els.innerDocList) return;
  if (els.docsView) els.docsView.classList.toggle("docs-list-collapsed", Boolean(state.docsListCollapsed));
  if (els.docsToggleListButton) els.docsToggleListButton.textContent = state.docsListCollapsed ? "Show list" : "Hide list";
  const docs = state.innerDocs || [];
  if (!state.selectedInnerDocId && docs.length) state.selectedInnerDocId = docs[0].id;
  if (state.selectedInnerDocId && !docs.some((doc) => doc.id === state.selectedInnerDocId)) {
    state.selectedInnerDocId = docs[0] ? docs[0].id : "";
  }
  els.innerDocList.replaceChildren();
  if (!docs.length) {
    els.innerDocList.append(emptyBlock("No docs yet. Create one to start writing."));
  } else {
    docs.forEach((doc) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `service-link-card docs-doc-card ${doc.id === state.selectedInnerDocId ? "active" : ""}`;
      card.append(textNode(doc.title), textNode(`${doc.type} - ${doc.owner === state.user.username ? "owned by you" : `shared by ${doc.owner}`}`));
      card.addEventListener("click", () => {
        state.selectedInnerDocId = doc.id;
        renderDocs();
      });
      els.innerDocList.append(card);
    });
  }
  const current = selectedInnerDoc();
  if (els.innerDocTitle) els.innerDocTitle.value = current ? current.title : "";
  if (els.innerDocType) els.innerDocType.value = current ? current.type : "doc";
  setInnerDocPageBody(current ? current.body : "");
  syncInnerDocMode();
  if (els.innerDocStatus) {
    els.innerDocStatus.textContent = current
      ? `Last saved ${formatDate(current.updatedAt || current.createdAt)}. ${current.sharedWith && current.sharedWith.length ? `Shared with ${current.sharedWith.length}.` : "Not shared yet."}`
      : "Create a doc, then press Save.";
  }
  updateInnerDocStats();
  renderShareTargets();
}

function toggleDocsList() {
  state.docsListCollapsed = !state.docsListCollapsed;
  renderDocs();
}

function selectedInnerDoc() {
  return (state.innerDocs || []).find((doc) => doc.id === state.selectedInnerDocId) || null;
}

function newInnerDoc() {
  state.selectedInnerDocId = "";
  if (els.innerDocTitle) els.innerDocTitle.value = "";
  if (els.innerDocType) els.innerDocType.value = "doc";
  setInnerDocPageBody("");
  if (els.innerDocStatus) els.innerDocStatus.textContent = "New unsaved doc.";
  if (els.innerDocTitle) els.innerDocTitle.focus();
}

function syncInnerDocMode() {
  const slides = els.innerDocType && els.innerDocType.value === "slides";
  if (els.innerDocForm) els.innerDocForm.classList.toggle("slides-mode", slides);
  if (els.innerDocPage) els.innerDocPage.classList.toggle("slides-mode", slides);
  if (slides && els.innerDocPage && !els.innerDocPage.innerText.trim()) {
    els.innerDocPage.innerHTML = defaultSlideHtml();
    updateInnerDocHiddenBody();
    updateInnerDocStats();
  }
}

async function saveInnerDoc(event) {
  if (event) event.preventDefault();
  updateInnerDocHiddenBody();
  try {
    const data = await api("/api/inner-docs", {
      method: "POST",
      json: {
        id: state.selectedInnerDocId,
        title: els.innerDocTitle.value.trim() || "Untitled doc",
        type: els.innerDocType.value,
        body: els.innerDocBody.value,
      },
    });
    state.innerDocs = data.innerDocs || state.innerDocs;
    state.selectedInnerDocId = data.doc ? data.doc.id : state.selectedInnerDocId;
    renderDocs();
    notify("Doc saved");
  } catch (error) {
    notify(error.message);
  }
}

function handleDocTool(event) {
  const button = event.currentTarget;
  if (!els.innerDocPage) return;
  els.innerDocPage.focus();
  if (button.dataset.docBlock) {
    document.execCommand("formatBlock", false, button.dataset.docBlock);
  } else if (button.dataset.docCommand) {
    document.execCommand(button.dataset.docCommand, false, null);
  }
  updateInnerDocHiddenBody();
  updateInnerDocStats();
}

function insertInnerSlide() {
  if (!els.innerDocPage) return;
  if (els.innerDocType) els.innerDocType.value = "slides";
  syncInnerDocMode();
  els.innerDocPage.focus();
  const slide = document.createElement("section");
  slide.className = "inner-slide";
  slide.innerHTML = "<h1>New slide</h1><p>Add your points here.</p>";
  els.innerDocPage.append(slide);
  updateInnerDocHiddenBody();
  updateInnerDocStats();
  slide.scrollIntoView({ behavior: "smooth", block: "center" });
}

function defaultSlideHtml() {
  return '<section class="inner-slide"><h1>Untitled slides</h1><p>Add your first point.</p></section>';
}

function downloadInnerDoc(format) {
  const doc = selectedInnerDoc();
  if (!doc) return notify("Save or choose a doc first");
  const extension = format === "txt" ? "txt" : "html";
  downloadUrl(`/api/inner-docs/${encodeURIComponent(doc.id)}/download?format=${extension}`, `${safeDownloadName(doc.title)}.${extension}`);
}

function safeDownloadName(value) {
  return String(value || "inner-doc").replace(/[^\w.\- ]+/g, "_").trim().slice(0, 80) || "inner-doc";
}

function roomDisplayName(roomId) {
  const id = String(roomId || "main");
  const room = (state.rooms || []).find((entry) => String(entry.id || "") === id);
  if (room && room.name) return room.name;
  return id === "main" ? "Main" : id;
}

function setInnerDocPageBody(value) {
  const html = normalizeInnerDocHtml(value);
  if (els.innerDocPage) els.innerDocPage.innerHTML = html;
  if (els.innerDocBody) els.innerDocBody.value = html;
}

function updateInnerDocHiddenBody() {
  if (!els.innerDocBody || !els.innerDocPage) return;
  els.innerDocBody.value = normalizeInnerDocHtml(els.innerDocPage.innerHTML);
}

function updateInnerDocStats() {
  if (!els.innerDocWordCount || !els.innerDocPage) return;
  const text = els.innerDocPage.innerText || "";
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.replace(/\s/g, "").length;
  els.innerDocWordCount.textContent = `${words} words - ${chars} chars`;
}

function cleanInnerDocPaste(event) {
  event.preventDefault();
  const text = (event.clipboardData || window.clipboardData).getData("text/plain");
  document.execCommand("insertText", false, text);
  updateInnerDocHiddenBody();
  updateInnerDocStats();
}

function normalizeInnerDocHtml(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/<[a-z][\s\S]*>/i.test(raw)) {
    const template = document.createElement("template");
    template.innerHTML = raw;
    template.content.querySelectorAll("script,style,iframe,object,embed,link,meta").forEach((node) => node.remove());
    template.content.querySelectorAll("*").forEach((node) => {
      [...node.attributes].forEach((attr) => {
        const name = attr.name.toLowerCase();
        const value = String(attr.value || "").trim().toLowerCase();
        const dangerousUrl = value.startsWith("javascript:") || value.startsWith("data:text/html") || value.startsWith("data:image/svg+xml");
        const dangerousStyle = name === "style" && (value.includes("javascript:") || value.includes("expression("));
        if (name.startsWith("on") || ["srcdoc", "formaction", "action"].includes(name) || dangerousUrl || dangerousStyle) node.removeAttribute(attr.name);
      });
    });
    return template.innerHTML;
  }
  return raw
    .split(/\n{2,}/)
    .map((block) => `<p>${escapeClientHtml(block).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

function escapeClientHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function shareInnerDoc() {
  const doc = selectedInnerDoc();
  const target = els.innerDocShareTarget ? els.innerDocShareTarget.value : "";
  if (!doc) return notify("Save or choose a doc first");
  if (!target) return notify("Choose an accepted friend or friend group");
  try {
    const data = await api("/api/inner-docs/share", {
      method: "POST",
      json: { id: doc.id, target },
    });
    state.innerDocs = data.innerDocs || state.innerDocs;
    if (data.dm) state.dms = [...state.dms.filter((entry) => entry.id !== data.dm.id), data.dm];
    renderDocs();
    renderDms();
    notify("Doc shared");
  } catch (error) {
    notify(error.message);
  }
}

async function deleteInnerDoc() {
  const doc = selectedInnerDoc();
  if (!doc) return notify("Choose a doc first");
  if (!window.confirm(`Delete "${doc.title}"?`)) return;
  try {
    const data = await api(`/api/inner-docs/${encodeURIComponent(doc.id)}`, { method: "DELETE" });
    state.innerDocs = data.innerDocs || [];
    state.selectedInnerDocId = state.innerDocs[0] ? state.innerDocs[0].id : "";
    renderDocs();
    notify("Doc deleted");
  } catch (error) {
    notify(error.message);
  }
}

async function saveSchoolLink(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const status = form.querySelector("[role=status]");
  const submit = form.querySelector("button[type=submit]");
  submit.disabled = true;
  status.textContent = "Saving link…";
  try {
    const { file } = await api("/api/files/links", {
      method: "POST",
      json: { title: form.elements.title.value, url: form.elements.url.value, private: !form.elements.shareWithSchool.checked },
    });
    if (!state.files.some((entry) => entry.id === file.id)) state.files.unshift(file);
    renderFiles();
    form.reset();
    status.textContent = "Link saved.";
  } catch (error) {
    status.textContent = error.message;
  } finally {
    submit.disabled = false;
  }
}

function renderFiles() {
  els.fileList.replaceChildren();

  if (!state.files.length) {
    els.fileList.append(emptyBlock("No files uploaded"));
    return;
  }

  state.files.forEach((file) => {
    const card = document.createElement("article");
    card.className = "file-card";

    const header = document.createElement("header");
    const title = document.createElement("h3");
    title.textContent = file.originalName;
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = file.private ? "Private" : file.category;
    header.append(title, tag);

    const meta = document.createElement("div");
    meta.className = "file-meta";
    meta.append(textNode(file.kind === "link" ? "External link" : `${file.kind} · ${formatBytes(file.size)}`), textNode(`Added by ${file.user}`), textNode(formatDate(file.createdAt)));
    if (file.private) meta.append(textNode("Visible only to uploader and admins"));
    if (file.releaseAt) meta.append(textNode(`Release at ${formatDate(file.releaseAt)}`));
    if (file.releaseRoom) meta.append(textNode(`Release room ${roomDisplayName(file.releaseRoom)}`));
    if (isOwner()) {
      meta.append(textNode(`From ${file.sourceIp || "unknown"}`));
      if (file.sourceAgent) meta.append(textNode(file.sourceAgent));
    }

    const isLink = file.kind === "link";
    const preview = isLink ? null : createFilePreview(file);
    const link = document.createElement("a");
    link.href = file.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = isLink ? "Open link (new tab)" : "Open file";

    const actions = document.createElement("div");
    actions.className = "file-actions";
    actions.append(link);
    const downloadButton = document.createElement("button");
    downloadButton.className = "ghost-light-button compact-button";
    downloadButton.type = "button";
    downloadButton.textContent = "Download";
    downloadButton.addEventListener("click", () => downloadUrl(downloadableUrl(file.url), file.originalName));
    if (isLink) actions.append(accountButton("Share in a message", () => fillShareLink(file.url, file.originalName)));
    else actions.append(downloadButton);
    if (!isLink && window.ConnectifiStudyNotes?.supports(file.originalName)) {
      if (!releasePending("notes")) actions.append(accountButton('Make notes', () => window.ConnectifiStudyNotes.open(file)));
      if (!releasePending("recall")) actions.append(accountButton('Play Recall Run', () => window.ConnectifiStudyNotes.open(file, 'game')));
    }
    if (isOwner() || (isLink && file.user === state.user?.username)) {
      const deleteButton = document.createElement("button");
      deleteButton.className = "ghost-light-button compact-button";
      deleteButton.type = "button";
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", () => deleteFile(file.id));
      actions.append(deleteButton);
    }

    card.append(header, meta);
    if (preview) card.append(preview);
    card.append(actions);
    els.fileList.append(card);
  });
}

function renderStore() {
  els.storeList.replaceChildren();
  const items = (state.store.items || []).filter((item) => item.active !== false);
  if (!items.length) {
    els.storeList.append(emptyBlock("No paid items yet"));
  } else {
    items.forEach((item) => {
      const card = document.createElement("article");
      card.className = "file-card";
      const header = document.createElement("header");
      const title = document.createElement("h3");
      title.textContent = item.name;
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = formatMoney(item.priceCents, item.currency);
      header.append(title, tag);
      const meta = document.createElement("div");
      meta.className = "file-meta";
      if (item.description) meta.append(textNode(item.description));
      const actions = document.createElement("div");
      actions.className = "file-actions";
      const request = accountButton("Request", () => requestStoreItem(item.id));
      actions.append(request);
      if (item.paymentLink) {
        const pay = accountButton("Pay link", () => window.open(item.paymentLink, "_blank", "noopener"));
        actions.append(pay);
      }
      card.append(header, meta, actions);
      els.storeList.append(card);
    });
  }

  renderOrders(els.orderList, state.store.orders || [], false);
}

function createFilePreview(file) {
  if (file.kind === "image") {
    const image = document.createElement("img");
    image.className = "file-preview image-preview";
    image.src = file.url;
    image.alt = file.originalName || "Image";
    image.loading = "lazy";
    attachFilePreviewFallback(image, file);
    return image;
  }

  if (file.kind === "video") {
    const video = document.createElement("video");
    video.className = "file-preview";
    video.src = file.url;
    video.controls = true;
    video.preload = "metadata";
    video.playsInline = true;
    attachFilePreviewFallback(video, file);
    return video;
  }

  if (file.kind === "audio") {
    const audio = document.createElement("audio");
    audio.className = "file-preview";
    audio.src = file.url;
    audio.controls = true;
    audio.preload = "metadata";
    attachFilePreviewFallback(audio, file);
    return audio;
  }

  return null;
}

function attachFilePreviewFallback(media, file) {
  if (!media) return;
  media.addEventListener("error", () => {
    const fallback = emptyBlock(`${file.kind || "File"} preview could not load here. Use Open file or Download.`);
    fallback.classList.add("file-preview-fallback");
    media.replaceWith(fallback);
  }, { once: true });
}

function appendMessageAttachment(item, attachment) {
  if (!attachment) return;
  const preview = createFilePreview(attachment);
  if (preview) {
    preview.classList.add("message-attachment");
    if (attachment.sticker) preview.classList.add("sticker-attachment");
    item.append(preview);
  }
  // A message can also have reactions and moderation controls. Reuse that
  // action row so attachments never create a second row outside the bubble.
  const actions = item.querySelector(":scope > .message-actions") || document.createElement("div");
  if (!actions.parentElement) {
    actions.className = "message-actions";
    item.append(actions);
  }
  const open = document.createElement("a");
  open.href = attachment.url;
  open.target = "_blank";
  open.rel = "noopener";
  open.textContent = attachment.originalName || "Open attachment";
  const download = document.createElement("button");
  download.className = "ghost-light-button compact-button";
  download.type = "button";
  download.textContent = "Download";
  download.addEventListener("click", () => downloadUrl(downloadableUrl(attachment.url), attachment.originalName || "attachment"));
  actions.append(open, download);
  item.append(actions);
}

function mergeVoicePeers(roomId, peers) {
  const room = roomId || "lobby";
  const merged = new Map(state.voicePeers.filter((peer) => peer.voiceRoomId !== room).map((peer) => [peer.id, peer]));
  (peers || []).forEach((peer) => {
    if (!peer || !peer.id || !peer.voiceRoomId) return;
    const next = { ...(state.peers.get(peer.id) || {}), ...peer };
    state.peers.set(peer.id, next);
    merged.set(peer.id, next);
  });
  state.voicePeers = Array.from(merged.values());
}

function voicePeopleForRoom(roomId) {
  const room = roomId || "lobby";
  const people = new Map();
  state.voicePeers.forEach((peer) => {
    if (peer.voiceRoomId === room) people.set(peer.id, peer);
  });
  state.peers.forEach((peer) => {
    if (peer.voiceRoomId === room) people.set(peer.id, peer);
  });
  return Array.from(people.values()).sort((a, b) => String(a.username || "").localeCompare(String(b.username || "")));
}

function renderVoice() {
  if (!els.voiceRoomSelect) return;
  const selectedRoom = els.voiceRoomSelect.value;
  if (!state.voiceRooms.length) state.voiceRooms = [{ id: "lobby", name: "Lobby Voice" }];
  const rooms = [...state.voiceRooms];
  if (state.voiceRoomId && !rooms.some((room) => room.id === state.voiceRoomId)) {
    rooms.push({ id: state.voiceRoomId, name: callRoomLabel(state.voiceRoomId) });
  }
  els.voiceRoomSelect.replaceChildren(
    ...rooms.map((room) => {
      const option = document.createElement("option");
      option.value = room.id;
      option.textContent = room.name;
      return option;
    })
  );
  els.voiceRoomSelect.value = state.voiceStream ? state.voiceRoomId :
    (rooms.some((room) => room.id === selectedRoom) ? selectedRoom : rooms[0].id);
  const joined = Boolean(state.voiceStream);
  for (const button of [els.joinVoiceButton, els.joinVideoButton]) button.classList.toggle("hidden", joined);
  for (const button of [els.leaveVoiceButton, els.muteVoiceButton, els.deafenVoiceButton]) button.classList.toggle("hidden", !joined);
  els.cameraVoiceButton.classList.toggle("hidden", !joined || !state.voiceVideoEnabled);
  els.voiceMediaGrid.classList.toggle("hidden", !joined);
  els.voiceSoundboard.classList.toggle("hidden", !joined);
  els.joinVoiceButton.disabled = joined || !featureAvailable("voice");
  els.joinVideoButton.disabled = joined || !featureAvailable("voice");
  els.leaveVoiceButton.disabled = !joined;
  els.muteVoiceButton.textContent = state.voiceMuted ? "Unmute" : "Mute";
  els.muteVoiceButton.disabled = !joined || !featureAvailable("voice");
  els.deafenVoiceButton.textContent = state.voiceDeafened ? "Undeafen" : "Deafen";
  els.deafenVoiceButton.disabled = !joined || !featureAvailable("voice");
  els.cameraVoiceButton.textContent = state.voiceCameraOff ? "Camera on" : "Camera off";
  els.cameraVoiceButton.disabled = !joined || !state.voiceVideoEnabled;
  document.querySelectorAll("[data-soundboard]").forEach((button) => {
    button.disabled = !joined || !featureAvailable("voice");
  });
  if (els.localCallPreview) {
    els.localCallPreview.srcObject = state.voiceStream;
    const previewVisible = joined && state.voiceVideoEnabled && !state.voiceCameraOff;
    els.localCallPreview.closest(".local-call-tile").classList.toggle("hidden", !previewVisible);
    if (previewVisible) playMedia(els.localCallPreview);
  }
  els.voiceState.textContent = !featureAvailable("voice")
    ? lockMessage("voice")
    : joined
      ? `${state.voiceVideoEnabled ? "Video" : "Voice"} call in ${els.voiceRoomSelect.selectedOptions[0]?.textContent || "voice"}`
      : "Choose a room and join voice or video";

  els.voicePeerList.replaceChildren();
  const peers = voicePeopleForRoom(state.voiceRoomId || "lobby");
  if (!peers.length && !joined) {
    els.voicePeerList.append(emptyBlock("No one in voice"));
  } else {
    if (joined) els.voicePeerList.append(adminCard(state.user.username, state.voiceMuted ? "Muted" : "Speaking", [state.voiceVideoEnabled ? state.voiceCameraOff ? "Camera off" : "Video on" : "Voice only", state.voiceDeafened ? "Deafened" : "Listening"]));
    peers.forEach((peer) => {
      if (peer.id !== state.clientId) {
        const pc = state.voiceConnections.get(peer.id);
        const callState = pc ? (pc.connectionState || pc.iceConnectionState || "connecting") : "Waiting";
        els.voicePeerList.append(adminCard(peer.username, peer.muted ? "Muted" : "Voice", [
          peer.videoEnabled ? peer.cameraOff ? "Camera off" : "Video on" : "Voice only",
          peer.deafened ? "Deafened" : "Connected",
          callState,
        ]));
      }
    });
  }
  renderDmCall();
}

function renderScreen() {
  const sharing = Boolean(state.localStream);
  const remoteActive = Boolean(els.remoteVideo.srcObject);
  const screenCaptureAvailable = Boolean(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
  els.startShareButton.disabled = sharing || (!state.settings.serverEnabled && !isOwner()) || !featureAvailable("screen") || !screenCaptureAvailable;
  els.stopShareButton.disabled = !sharing;
  els.emptyScreen.classList.toggle("hidden", remoteActive);

  if (sharing) {
    els.screenStatus.textContent = state.screenConnectionState ? `Sharing your screen - ${state.screenConnectionState}` : "Sharing your screen";
  } else if (remoteActive) {
    const peer = state.peers.get(state.remoteFrom);
    els.screenStatus.textContent = `${peer ? peer.username : "Peer"} is sharing`;
  } else if (!featureAvailable("screen")) {
    els.screenStatus.textContent = lockMessage("screen");
  } else if (!screenCaptureAvailable) {
    els.screenStatus.textContent = "Screen sharing is not available in this browser";
  } else {
    els.screenStatus.textContent = state.settings.serverEnabled || isOwner() ? "No active share" : "Room paused";
  }
}

function renderPeers() {
  if (!els.peerList) return;
  els.peerList.replaceChildren();

  if (!state.peers.size) {
    els.peerList.append(emptyBlock("No other users online"));
  } else {
    state.peers.forEach((peer) => {
      const item = document.createElement("div");
      item.className = "peer";
      const name = document.createElement("span");
      name.textContent = peer.username;
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = peer.sharing ? "Sharing" : "Online";

      const details = document.createElement("div");
      details.className = "peer-details";
      details.append(name, tag);

      const location = state.peerLocations.get(peer.id) || peer.location;
      if (location) {
        const locationLink = document.createElement("a");
        locationLink.href = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
        locationLink.target = "_blank";
        locationLink.rel = "noopener";
        locationLink.textContent = "Location";
        details.append(locationLink);
      }

      item.append(details);
      if (isOwner()) {
        const actions = document.createElement("div");
        actions.className = "peer-actions";
        const screenButton = document.createElement("button");
        screenButton.className = "ghost-light-button compact-button";
        screenButton.type = "button";
        screenButton.textContent = "Screen";
        screenButton.addEventListener("click", () => requestPeerScreen(peer.id));
        const locationButton = document.createElement("button");
        locationButton.className = "ghost-light-button compact-button";
        locationButton.type = "button";
        locationButton.textContent = "Location";
        locationButton.addEventListener("click", () => requestPeerLocation(peer.id));
        actions.append(screenButton, locationButton);
        item.append(actions);
      }
      els.peerList.append(item);
    });
  }

  els.peerCount.textContent = String(state.peers.size + (state.loggedIn ? 1 : 0));
}

function renderVpn() {
  els.vpnLocation.replaceChildren(
    ...state.locations.map((location) => {
      const option = document.createElement("option");
      option.value = location;
      option.textContent = location;
      return option;
    })
  );

  setInputIfNotFocused(els.vpnUsername, state.vpn.username || "");
  setInputIfNotFocused(els.vpnLocation, state.vpn.location || state.locations[0] || "United States");
  els.vpnEnabled.checked = Boolean(state.vpn.enabled);
  els.vpnState.textContent = state.vpn.enabled ? "Enabled" : "Off";
  els.vpnLocationStatus.textContent = state.vpn.location || "-";
  els.vpnUserStatus.textContent = state.vpn.username || "-";
  els.vpnPasswordStatus.textContent = state.vpn.passwordSet ? "Set" : "Not set";

  const admin = isOwner();
  [els.vpnUsername, els.vpnPassword, els.vpnLocation, els.vpnEnabled, els.saveVpnButton].forEach((input) => {
    input.disabled = !admin;
  });
}

function renderServer() {
  return renderWithFocusPreserved(renderServerInner);
}

function renderServerInner() {
  const enabled = Boolean(state.settings.serverEnabled);
  els.serverStateText.textContent = enabled
    ? "Active"
    : `Shutdown${state.settings.shutdownBy ? ` by ${state.settings.shutdownBy}` : ""}`;
  setInputIfNotFocused(els.roomNameInput, state.settings.roomName || "Connectifi");
  setInputIfNotFocused(els.signupMode, state.settings.signupMode || "request");
  els.requireContact.checked = state.settings.requireContact !== false;
  setInputIfNotFocused(els.acceptedEmailDomains, Array.isArray(state.settings.acceptedEmailDomains) ? state.settings.acceptedEmailDomains.join(", ") : "");
  if (els.requireProfileUpdate) els.requireProfileUpdate.checked = Boolean(state.settings.requireProfileUpdate);
  setInputIfNotFocused(els.adminContactEmail, state.settings.adminContactEmail || "");
  if (els.passwordResetEnabled) els.passwordResetEnabled.checked = state.settings.passwordResetEnabled !== false;
  if (els.triggerProfileUpdateButton) {
    const requestedAt = state.settings.profileUpdateRequestedAt ? `Last triggered ${formatDate(state.settings.profileUpdateRequestedAt)}` : "Trigger profile update now";
    els.triggerProfileUpdateButton.textContent = requestedAt;
  }
  if (els.clearProfileUpdateButton) {
    els.clearProfileUpdateButton.classList.toggle("hidden", !state.settings.requireProfileUpdate && !state.settings.profileUpdateRequestedAt);
  }
  setInputIfNotFocused(els.reportEmails, Array.isArray(state.settings.reportEmails) ? state.settings.reportEmails.join(", ") : "");
  setInputIfNotFocused(els.strikeEmails, Array.isArray(state.settings.strikeEmails) ? state.settings.strikeEmails.join(", ") : "");
  const routes = state.settings.emailRoutes || {};
  setInputIfNotFocused(els.emailReports, Array.isArray(routes.reports) ? routes.reports.join(", ") : "");
  if (els.emailAccounts) {
    const accounts = Array.isArray(routes.accountRequests) && routes.accountRequests.length
      ? routes.accountRequests
      : Array.isArray(routes.signups) ? routes.signups : [];
    setInputIfNotFocused(els.emailAccounts, accounts.join(", "));
  }
  setInputIfNotFocused(els.emailAnnouncements, Array.isArray(routes.announcements) ? routes.announcements.join(", ") : "");
  setInputIfNotFocused(els.emailLoginFailures, Array.isArray(routes.loginFailures) ? routes.loginFailures.join(", ") : "");
  setInputIfNotFocused(els.moderatorLogAccessUsers, Array.isArray(state.settings.moderationSettings && state.settings.moderationSettings.logAccessUsers) ? state.settings.moderationSettings.logAccessUsers.join(", ") : "");
  setInputIfNotFocused(els.emailGeneral, Array.isArray(routes.general) ? routes.general.join(", ") : "");
  const contacts = state.settings.emailContacts || {};
  setInputIfNotFocused(els.emailContactNoreply, contacts.noreply || "noreply@connectifi.in");
  setInputIfNotFocused(els.emailContactReports, contacts.reports || "report@connectifi.in");
  setInputIfNotFocused(els.emailContactSecurity, contacts.security || "security@connectifi.in");
  setInputIfNotFocused(els.emailContactSupport, contacts.support || "support@connectifi.in");
  setInputIfNotFocused(els.emailContactAdmin, contacts.admin || "admin@connectifi.in");
  setInputIfNotFocused(els.reportRetentionDays, String(Math.max(1, Math.min(3650, Number(state.settings.reportRetentionDays || 30)))));
  setInputIfNotFocused(els.chessUrlInput, currentChessUrl());
  setInputIfNotFocused(els.gameLinksInput, gameLinksInputValue(state.settings.gameLinks || []));
  const persistent = state.settings.persistentLogin || {};
  if (els.persistentDefaultEnabled) els.persistentDefaultEnabled.checked = persistent.defaultEnabled !== false;
  setInputIfNotFocused(els.persistentGrades, Array.isArray(persistent.grades) ? persistent.grades.join(", ") : "");
  setInputIfNotFocused(els.persistentRoles, Array.isArray(persistent.roles) ? persistent.roles.join(", ") : "");
  setInputIfNotFocused(els.persistentRooms, Array.isArray(persistent.rooms) ? persistent.rooms.join(", ") : "");
  renderGames();
  if (state.activeView === 'chess' && els.chessFrame && !els.chessFrame.src) els.chessFrame.src = selectedGameLink().url;
  els.serverEnabled.checked = enabled;
  if (els.newAccountPersistent) els.newAccountPersistent.checked = effectivePersistentDefaultForNewAccount();

  const admin = isOwner();
  const failsafe = state.settings.ownerFailsafe || {};
  if (els.ownerFailsafePanel) els.ownerFailsafePanel.classList.toggle("hidden", !admin);
  if (els.ownerFailsafeStatus) {
    if (failsafe.locked) {
      els.ownerFailsafeStatus.textContent = "Recovery lock active. Only the owner admin can unlock the server with the recovery code.";
    } else if (failsafe.dedicatedRecoveryCode) {
      els.ownerFailsafeStatus.textContent = "Dedicated recovery code is set. Protected owner actions will lock the server and notify the registered security/admin emails.";
    } else {
      els.ownerFailsafeStatus.textContent = "Set a dedicated recovery code. Until then, the owner account password is used only as a recovery fallback.";
    }
  }
  if (els.ownerFailsafeUnlockForm) els.ownerFailsafeUnlockForm.classList.toggle("hidden", !admin || !failsafe.locked);
  if (els.ownerCheckinStatus) {
    const checkin = state.settings.ownerCheckin || {};
    if (els.ownerCheckinTime && document.activeElement !== els.ownerCheckinTime) els.ownerCheckinTime.value = checkin.scheduleTime || "12:00";
    if (checkin.pending) {
      els.ownerCheckinStatus.textContent = `A check-in is due. Submit a code before ${formatDate(checkin.deadlineAt)} or the owner recovery lock will activate.`;
    } else if (checkin.moderatorOnlyActive) {
      els.ownerCheckinStatus.textContent = `Moderator continuity mode is active. Only moderators and owner admins can use the app. Next ${checkin.cadence || "weekly"} check-in: ${formatDate(checkin.nextCheckAt)}.`;
    } else if (checkin.restrictionActive) {
      els.ownerCheckinStatus.textContent = `Limited mode is active: ${(checkin.restrictedFeatures || []).map(featureLabel).join(", ")}. Next ${checkin.cadence || "weekly"} check-in: ${formatDate(checkin.nextCheckAt)}.`;
    } else {
      els.ownerCheckinStatus.textContent = `Next ${checkin.cadence || "weekly"} check-in: ${formatDate(checkin.nextCheckAt)}. Delivery time: ${checkin.scheduleTime || "12:00"} IST.`;
    }
  }
  const checkinAccessState = state.settings.ownerCheckin || {};
  const canSubmitOwnerCheckin = Boolean(checkinAccessState.pending || checkinAccessState.moderatorOnlyActive || checkinAccessState.restrictionActive || failsafe.locked);
  if (els.ownerCheckinCode) els.ownerCheckinCode.disabled = !admin || !canSubmitOwnerCheckin;
  if (els.submitOwnerCheckinButton) els.submitOwnerCheckinButton.disabled = !admin || !canSubmitOwnerCheckin;
  if (els.testOwnerCheckinButton) els.testOwnerCheckinButton.disabled = !admin || Boolean((state.settings.ownerCheckin || {}).pending);
  [els.roomNameInput, els.signupMode, els.requireContact, els.acceptedEmailDomains, els.adminContactEmail, els.passwordResetEnabled, els.requireProfileUpdate, els.triggerProfileUpdateButton, els.clearProfileUpdateButton, els.reportEmails, els.strikeEmails, els.emailReports, els.emailAccounts, els.emailAnnouncements, els.emailLoginFailures, els.moderatorLogAccessUsers, els.emailGeneral, els.emailContactNoreply, els.emailContactReports, els.emailContactSecurity, els.emailContactSupport, els.emailContactAdmin, els.testEmailRoute, els.reportRetentionDays, els.chessUrlInput, els.gameLinksInput, els.persistentDefaultEnabled, els.persistentGrades, els.persistentRoles, els.persistentRooms, els.serverEnabled, els.saveServerButton, els.shutdownServerButton, els.restartServerButton, els.ownerCheckinTime, els.saveOwnerCheckinScheduleButton].forEach((input) => {
    if (!input) return;
    input.disabled = !admin;
  });
  els.shutdownServerButton.disabled = !admin || !enabled;
  els.restartServerButton.disabled = !admin || enabled;
}

function setInputIfNotFocused(input, value) {
  if (!input || document.activeElement === input || inputDrafts.has(input)) return;
  input.value = value == null ? "" : String(value);
}

function renderEmailStatus() {
  if (!els.emailStatusText) return;
  if (!isOwner()) {
    els.emailStatusText.textContent = "";
    return;
  }
  const status = state.emailStatus || {};
  const providers = status.providers || {};
  const enabledProviders = Object.entries(providers)
    .filter(([, enabled]) => enabled)
    .map(([name]) => name.charAt(0).toUpperCase() + name.slice(1));
  const recipients = Array.isArray(status.recipients) ? status.recipients : [];
  const from = status.from || "not set";
  const contacts = status.contacts || state.settings.emailContacts || {};
  if (!recipients.length) {
    els.emailStatusText.textContent = "Email alerts need at least one report email in this box.";
    return;
  }
  if (!enabledProviders.length) {
    els.emailStatusText.textContent = "Email alerts need SMTP settings, BREVO_API_KEY, RESEND_API_KEY, SENDGRID_API_KEY, or INNER_EMAIL_WEBHOOK_URL in Render.";
    return;
  }
  els.emailStatusText.textContent = `Email alerts: ${enabledProviders.join(", ")} configured. Sending from ${from}. Default recipients: ${recipients.join(", ")}. Contacts: reports ${contacts.reports || "-"}, security ${contacts.security || "-"}, support ${contacts.support || "-"}, admin ${contacts.admin || "-"}.`;
}

async function refreshEmailStatus() {
  if (!isOwner()) return;
  const data = await api("/api/email/status");
  state.emailStatus = data.email || state.emailStatus;
  renderEmailStatus();
}

function renderQuickEdit() {
  if (!els.quickEditForm) return;
  const admin = isOwner();
  els.quickEditForm.classList.toggle("hidden", !admin);
  if (!admin) return;
  renderPromoteExistingAdmin();
  const custom = state.settings.customizations || {};
  setInputIfNotFocused(els.quickAppName, custom.appName || "");
  setInputIfNotFocused(els.quickConnectedLabel, custom.connectedLabel || "");
  setInputIfNotFocused(els.quickDisconnectedLabel, custom.disconnectedLabel || "");
  setInputIfNotFocused(els.quickServerOnLabel, custom.serverOnLabel || "");
  setInputIfNotFocused(els.quickServerOffLabel, custom.serverOffLabel || "");
  setInputIfNotFocused(els.quickVersionLabel, custom.versionLabel || "");
  setInputIfNotFocused(els.quickUpdateTitle, custom.updateTitle || "");
  setInputIfNotFocused(els.quickUpdateNote, custom.updateNote || "");
  setInputIfNotFocused(els.quickNotice, custom.notice || "");
  setInputIfNotFocused(els.quickGlobalTheme, custom.globalTheme || "");
  setInputIfNotFocused(els.quickGlobalVisualStyle, custom.globalVisualStyle || "");
  setInputIfNotFocused(els.quickAccent, /^#[0-9a-f]{6}$/i.test(custom.accent || "") ? custom.accent : "#245c4f");
  setInputIfNotFocused(els.quickDensity, custom.density || "comfortable");
  els.quickRounded.checked = custom.rounded !== false;
  setInputIfNotFocused(els.quickCustomCss, custom.customCss || "");
}

function renderUsers() {
  if (!els.ownerPasswordForm) return;
  const admin = isOwner();
  [els.ownerPasswordForm, els.createAccountForm, els.accountManager, els.roomForm].forEach((element) => {
    element.classList.toggle("hidden", !admin);
  });
  if (els.featureLockForm) els.featureLockForm.classList.toggle("hidden", !isModerator());
  renderFeatureLockControls();
  if (!admin) return;
  renderDelegatedAdminFeatures();
  if (document.activeElement !== els.accountSearchInput) {
    els.accountSearchInput.value = state.accountSearch || "";
  }
  if (els.accountGradeFilter && document.activeElement !== els.accountGradeFilter) {
    els.accountGradeFilter.value = state.accountGradeFilter || "";
  }
  if (els.accountSort && document.activeElement !== els.accountSort) {
    els.accountSort.value = state.accountSort === "class" ? "class" : "alphabetical";
  }

  els.resetUser.replaceChildren(
    ...state.users.map((user) => {
      const option = document.createElement("option");
      option.value = user.username;
      option.textContent = `${user.username} (${user.role})`;
      return option;
    })
  );
  els.resetPasswordButton.disabled = state.users.length === 0;

  els.accountList.replaceChildren();
  const visibleUsers = filterUsersForAdmin(state.users);
  syncSearchedAccountDetails(visibleUsers);
  renderAccountDetails();
  if (els.showAllAccountsButton) {
    els.showAllAccountsButton.textContent = state.accountShowAll ? "Hide members" : "Show all members";
  }
  if (els.accountListWrap) els.accountListWrap.classList.toggle("hidden", state.accountListCollapsed);
  if (els.toggleAccountListButton) {
    els.toggleAccountListButton.textContent = state.accountListCollapsed ? "Expand list" : "Collapse list";
    els.toggleAccountListButton.setAttribute("aria-expanded", state.accountListCollapsed ? "false" : "true");
  }
  if (!String(state.accountSearch || "").trim() && !String(state.accountGradeFilter || "").trim() && !state.accountShowAll && !visibleUsers.length) {
    els.accountList.append(emptyBlock("Public admin accounts show here. Search a username/email/phone/IP/device or choose a grade to show more accounts."));
    return;
  }
  if (!state.users.length) {
    els.accountList.append(emptyBlock("No accounts yet"));
    return;
  }
  if (!visibleUsers.length) {
    els.accountList.append(emptyBlock("No accounts match that search"));
    return;
  }

  visibleUsers.forEach((user) => {
    const username = user.username.toLowerCase();
    const isMainAdmin = user.owner || user.passwordOnly;
    const isCurrentUser = state.user && username === state.user.username.toLowerCase();
    const item = document.createElement("article");
    item.className = "account-card";

    const head = document.createElement("div");
    head.className = "account-head";
    const name = document.createElement("strong");
    name.textContent = user.username;
    const badge = document.createElement("span");
    badge.className = "tag";
    badge.textContent = user.banned ? "Banned" : user.role;
    head.append(name, badge);

    const meta = document.createElement("div");
    meta.className = "account-meta";
    meta.append(textNode(`Access ${user.role}`));
    meta.append(textNode(`Persistent login ${user.allowPersistentLogin ? "allowed" : "off"}`));
    meta.append(textNode(`Created ${formatDate(user.createdAt) || "-"}`));
    if (user.createdBy) meta.append(textNode(`By ${user.createdBy}`));
    if (user.grade) meta.append(textNode(`Grade ${user.grade}`));
    if (user.parentEmails?.length) meta.append(textNode(`Parent emails: ${user.parentEmails.join(', ')}`));
    if (user.lastLoginAt) meta.append(textNode(`Last login ${formatDate(user.lastLoginAt)}`));
    if (user.lastLoginIp) meta.append(textNode(`From ${user.lastLoginIp}`));
    if (user.lastLoginDevice) meta.append(textNode(`Device ${user.lastLoginDevice}`));
    if (user.lastLoginApproximateLocation) meta.append(textNode(`Approx ${formatApproxLocation(user.lastLoginApproximateLocation)}`));
    if (user.tempAdminUntil) meta.append(textNode(`Temp admin until ${formatDate(user.tempAdminUntil)}`));
    if (user.bannedUntil) meta.append(textNode(`Ban until ${formatDate(user.bannedUntil)}`));
    if (user.banReason) meta.append(textNode(user.banReason));
    meta.append(textNode(`Strikes ${user.strikeCount || 0}`));
    const strikeList = renderStrikeSummary(user.strikes);
    if (strikeList) meta.append(strikeList);

    const actions = document.createElement("div");
    actions.className = "account-action-groups";
    const gradeSelect = document.createElement("select");
    gradeSelect.className = "compact-select account-grade-select";
    gradeSelect.setAttribute("aria-label", `Grade for ${user.username}`);
    gradeOptions().forEach((option) => gradeSelect.append(option));
    gradeSelect.value = normalizeClientGrade(user.grade || "");
    gradeSelect.disabled = isMainAdmin;
    const gradeButton = accountButton("Save grade", () =>
      updateUser(user.username, { grade: gradeSelect.value })
    );
    gradeButton.disabled = isMainAdmin;
    const roleButton = accountButton(`Change to ${nextRoleLabel(user.role)}`, () =>
      updateUser(user.username, { role: nextRole(user.role) })
    );
    roleButton.disabled = isMainAdmin || String(user.role || "").toLowerCase() === "admin";
    const makeAdmin = accountButton("Make admin", () => {
      if (window.confirm(`Make ${user.username} a non-owner admin? You can choose their allowed tools in Non-owner admin access.`)) {
        updateUser(user.username, { role: "admin" });
      }
    });
    const persistentButton = accountButton(user.allowPersistentLogin ? "Disable persistent" : "Allow persistent", () =>
      updateUser(user.username, { allowPersistentLogin: !user.allowPersistentLogin })
    );
    const detailsButton = accountButton("Details & files", () => openAccountDetails(user.username));
    const detailTabButton = accountButton("Open tab", () => openAccountDetailTab(user.username));
    const tempAdminHour = accountButton("Temp admin 1h", () => updateUser(user.username, { tempAdminMinutes: 60 }));
    const tempAdminDay = accountButton("Temp admin 24h", () => updateUser(user.username, { tempAdminMinutes: 1440 }));
    const clearTempAdmin = accountButton("Clear temp admin", () => updateUser(user.username, { clearTempAdmin: true }));
    const banFive = accountButton("Ban 5m", () => banUser(user.username, 5));
    const banShort = accountButton("Ban 15m", () => banUser(user.username, 15));
    const banHour = accountButton("Ban 1h", () => banUser(user.username, 60));
    const banDay = accountButton("Ban 24h", () => banUser(user.username, 1440));
    const unban = accountButton("Unban", () => banUser(user.username, 0));
    const remove = accountButton("Delete", () => deleteUser(user.username));
    const strike = accountButton("Issue strike", () => issueStrike(user.username));
    const removeLatestStrike = accountButton("Remove latest strike", () => {
      const latest = Array.isArray(user.strikes) ? user.strikes[user.strikes.length - 1] : null;
      if (latest && latest.id) removeAccountStrikes(user.username, latest.id);
    });
    const clearStrikes = accountButton("Clear all strikes", () => removeAccountStrikes(user.username, "", true));
    banFive.disabled = isMainAdmin;
    banShort.disabled = isMainAdmin;
    banHour.disabled = isMainAdmin;
    banDay.disabled = isMainAdmin;
    unban.disabled = isMainAdmin;
    tempAdminHour.disabled = isMainAdmin || String(user.role || "").toLowerCase() === "admin";
    tempAdminDay.disabled = isMainAdmin || String(user.role || "").toLowerCase() === "admin";
    clearTempAdmin.disabled = isMainAdmin || !user.tempAdminUntil;
    makeAdmin.disabled = isMainAdmin || String(user.role || "").toLowerCase() === "admin";
    remove.disabled = user.passwordOnly || isCurrentUser || (user.owner && !state.user.passwordOnly);
    persistentButton.disabled = Boolean(user.passwordOnly);
    strike.disabled = isMainAdmin && !isOwner();
    removeLatestStrike.disabled = !Array.isArray(user.strikes) || !user.strikes.length;
    clearStrikes.disabled = !Array.isArray(user.strikes) || !user.strikes.length;
    actions.append(
      accountActionGroup("Account access", [gradeSelect, gradeButton, roleButton, makeAdmin, persistentButton, detailsButton, detailTabButton], true),
      accountActionGroup("Temporary access", [tempAdminHour, tempAdminDay, clearTempAdmin], Boolean(user.tempAdminUntil)),
      accountActionGroup("Safety and strikes", [strike, removeLatestStrike, clearStrikes, banFive, banShort, banHour, banDay, unban, remove], false)
    );
    if (state.user.passwordOnly && !user.passwordOnly) {
      const access = document.createElement("select");
      access.className = "compact-select";
      access.setAttribute("aria-label", `Access level for ${user.username}`);
      ["member", "moderator", "admin", "owner"].forEach(value => {
        access.add(new Option(value === "owner" ? "Owner admin" : value[0].toUpperCase() + value.slice(1), value));
      });
      access.value = user.owner ? "owner" : user.role;
      const saveAccess = accountButton("Save access level", () => changeAccountPrivilege(user.username, access.value, saveAccess));
      actions.append(accountActionGroup("Privilege management", [access, saveAccess], false));
    }

    item.append(head, meta, actions);
    els.accountList.append(item);
  });
}

function renderFeatureLocks() {
  if (!els.featureLockList) return;
  els.featureLockList.replaceChildren();
  const locks = Object.entries(state.settings.featureLocks || {});
  if (!locks.length) {
    els.featureLockList.append(emptyBlock("No active locks"));
    return;
  }

  locks.forEach(([feature, lock]) => {
    const item = document.createElement("article");
    item.className = "account-card";
    const head = document.createElement("div");
    head.className = "account-head";
    const name = document.createElement("strong");
    name.textContent = featureLabel(feature);
    const badge = document.createElement("span");
    badge.className = "tag";
    const schedules = normalizeFeatureSchedules(lock.schedules || []);
    const startsAt = Date.parse(lock.disabledFrom || "");
    badge.textContent = schedules.length ? `${schedules.length} schedule${schedules.length === 1 ? "" : "s"}` : Number.isFinite(startsAt) && startsAt > Date.now() ? "Scheduled" : "Locked";
    head.append(name, badge);

    const meta = document.createElement("div");
    meta.className = "account-meta";
    if (lock.disabledUntil) {
      if (lock.disabledFrom) meta.append(textNode(`Starts ${formatDate(lock.disabledFrom)}`));
      meta.append(textNode(`Until ${formatDate(lock.disabledUntil)}`));
    }
    if (lock.disabledBy) meta.append(textNode(`By ${lock.disabledBy}`));
    if (lock.roomId) meta.append(textNode(`Room ${lock.roomId}`));
    if (Array.isArray(lock.roles) && lock.roles.length) meta.append(textNode(`Roles ${lock.roles.join(", ")}`));
    if (lock.reason) meta.append(textNode(lock.reason));
    (lock.exemptions || []).forEach((exemption) => {
      meta.append(textNode(`Class ${exemption.grade} allowed in room ${exemption.roomId || "all rooms"} until ${formatDate(exemption.until)}`));
    });
    schedules.forEach((schedule) => {
      meta.append(textNode(`${formatScheduleTime(schedule.startTime)} - ${formatScheduleTime(schedule.endTime)} / ${schedule.days.map(dayLabel).join(", ")}${schedule.repeats ? " / repeats" : ""}${schedule.roomId ? ` / room ${schedule.roomId}` : ""}${schedule.roles.length ? ` / roles ${schedule.roles.join(", ")}` : ""}${schedule.reason ? ` / ${schedule.reason}` : ""}`));
    });

    const actions = document.createElement("div");
    actions.className = "account-actions";
    if (lock.disabledUntil && (isDev() || lock.roomId)) actions.append(accountButton("Unlock", () => quickFeatureUnlock(feature, lock.roomId)));
    schedules.forEach((schedule) => {
      if (!isDev() && !schedule.roomId) return;
      actions.append(
        accountButton("Edit", () => editFeatureSchedule(feature, schedule)),
        accountButton("Remove", () => removeFeatureSchedule(feature, schedule.id))
      );
    });
    if (!actions.children.length && isDev()) actions.append(accountButton("Unlock", () => quickFeatureUnlock(feature)));
    item.append(head, meta, actions);
    els.featureLockList.append(item);
  });
}

function renderModeratorPanel() {
  const moderator = isModerator() && !hasBuiltInControlAccess();
  const roomControlAllowed = canUseModeratorCapability("room-controls");
  const reportAllowed = canUseModeratorCapability("reports");
  const strikeAllowed = isPermanentAdmin() || canUseModeratorCapability("strikes") || canUseModeratorCapability("member-actions");
  const formSlot = moderator ? els.moderatorFeatureLockSlot : els.adminFeatureLockSlot;
  const lockPanelSlot = moderator ? els.moderatorFeatureLockPanelSlot : els.adminFeatureLockPanelSlot;
  if (els.featureLockForm && formSlot && els.featureLockForm.parentElement !== formSlot) formSlot.append(els.featureLockForm);
  if (els.featureLockPanel && lockPanelSlot && els.featureLockPanel.parentElement !== lockPanelSlot) lockPanelSlot.append(els.featureLockPanel);
  if (els.featureLockPanel) els.featureLockPanel.classList.toggle("hidden", !isDev() && !moderator);
  if (els.moderatorRoomControlsPanel) els.moderatorRoomControlsPanel.classList.toggle("hidden", moderator && !roomControlAllowed);
  if (els.moderatorReportsPanel) els.moderatorReportsPanel.classList.toggle("hidden", moderator && !reportAllowed);
  if (els.moderatorStrikesPanel) els.moderatorStrikesPanel.classList.toggle("hidden", moderator && !strikeAllowed);
  if (els.moderatorAttendancePanel) els.moderatorAttendancePanel.classList.toggle("hidden", !moderator);

  if (!els.moderatorRoomList) return;
  els.moderatorRoomList.replaceChildren();
  renderModeratorAuditLogs();
  renderModeratorStrikeAccounts();
  if (!moderator) return;
  const rooms = (state.rooms || []).slice().sort((left, right) => String(left.name || left.id).localeCompare(String(right.name || right.id)));
  const openReports = (state.reports || []).filter((report) => !reportClosed(report)).length;
  const activeLimits = Object.values(state.settings.featureLocks || {}).reduce((count, lock) => {
    const roomLock = lock && lock.roomId ? 1 : 0;
    const scheduled = normalizeFeatureSchedules(lock && lock.schedules || []).filter((schedule) => schedule.roomId).length;
    return count + roomLock + scheduled;
  }, 0);
  if (els.moderatorScope) {
    els.moderatorScope.textContent = `${rooms.length} room${rooms.length === 1 ? "" : "s"} · ${openReports} open report${openReports === 1 ? "" : "s"}`;
  }
  if (els.moderatorRoomCount) els.moderatorRoomCount.textContent = String(rooms.length);
  if (els.moderatorReportCount) els.moderatorReportCount.textContent = String(openReports);
  if (els.moderatorLimitCount) els.moderatorLimitCount.textContent = String(activeLimits);
  renderModeratorAttendancePanel(rooms);
  if (!rooms.length) {
    els.moderatorRoomList.append(emptyBlock("No rooms available"));
    return;
  }
  rooms.forEach((room) => {
    const card = adminCard(room.name || room.id, room.private || room.inviteOnly ? "Restricted room" : "Open room", [
      room.category || "General",
      room.requiresPassword ? "Password protected" : "No password",
    ]);
    card.classList.add("moderator-room-card");
    const actions = document.createElement("div");
    actions.className = "account-actions";
    actions.append(accountButton("Manage screen time", () => {
      if (els.featureLockRoom) els.featureLockRoom.value = room.id || "";
      if (els.featureLockForm) els.featureLockForm.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => els.featureName && els.featureName.focus(), 250);
    }));
    actions.append(accountButton("Open room", () => {
      state.selectedRoomId = room.id || "main";
      if (els.roomSelect) els.roomSelect.value = state.selectedRoomId;
      showView("messages");
      renderRooms();
      renderMessages();
    }));
    card.append(actions);
    els.moderatorRoomList.append(card);
  });
}

function renderModeratorAttendancePanel(rooms = state.rooms || []) {
  if (!els.moderatorAttendancePanel || !isModerator() || hasBuiltInControlAccess()) return;
  const sortedRooms = (rooms || []).slice().sort((left, right) => String(left.name || left.id).localeCompare(String(right.name || right.id)));
  const attendance = state.moderatorAttendance;
  if (!attendance.date) attendance.date = localInputDate();
  if (!attendance.roomId && sortedRooms[0]) attendance.roomId = sortedRooms[0].id || "main";
  if (els.moderatorAttendanceRoom) {
    const previous = els.moderatorAttendanceRoom.value || attendance.roomId;
    els.moderatorAttendanceRoom.replaceChildren(
      ...sortedRooms.map((room) => optionElement(room.id || "main", room.name || room.id || "Room"))
    );
    els.moderatorAttendanceRoom.value = sortedRooms.some((room) => (room.id || "main") === previous) ? previous : attendance.roomId;
    attendance.roomId = els.moderatorAttendanceRoom.value || attendance.roomId;
  }
  if (els.moderatorAttendanceDate) setInputIfNotFocused(els.moderatorAttendanceDate, attendance.date || localInputDate());
  renderModeratorAttendanceRows();
  const key = `${attendance.roomId}:${attendance.date}`;
  if (state.activeView === "moderator" && attendance.roomId && attendance.date && attendance.loadedKey !== key && !attendance.loading) {
    loadModeratorAttendance({ silent: true }).catch(() => {});
  }
}

function renderModeratorAttendanceRows() {
  const attendance = state.moderatorAttendance;
  if (!els.moderatorAttendanceList || !els.moderatorAttendanceSummary) return;
  els.moderatorAttendanceList.replaceChildren();
  if (attendance.loading) {
    els.moderatorAttendanceSummary.textContent = "Loading attendance";
    els.moderatorAttendanceList.append(emptyBlock("Loading room members"));
    return;
  }
  const members = Array.isArray(attendance.members) ? attendance.members : [];
  const counts = members.reduce((acc, member) => {
    const status = member.status || "unmarked";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});
  els.moderatorAttendanceSummary.textContent = members.length
    ? `${members.length} member${members.length === 1 ? "" : "s"} · present ${counts.present || 0} · absent ${counts.absent || 0} · late ${counts.late || 0} · excused ${counts.excused || 0}`
    : "No members in this room";
  if (attendance.updatedAt) {
    els.moderatorAttendanceSummary.textContent += ` · saved by ${attendance.updatedBy || "moderator"} ${formatDate(attendance.updatedAt)}`;
  }
  if (!members.length) {
    els.moderatorAttendanceList.append(emptyBlock("No room members found"));
    return;
  }
  members.forEach((member) => {
    const row = document.createElement("article");
    row.className = "attendance-row";
    row.dataset.status = member.status || "unmarked";
    const info = document.createElement("div");
    info.className = "attendance-member";
    const name = document.createElement("strong");
    name.textContent = member.displayName && member.displayName !== member.username ? `${member.displayName} (${member.username})` : member.username;
    const meta = document.createElement("span");
    meta.textContent = [member.grade ? `Grade ${member.grade}` : "", member.role || "member"].filter(Boolean).join(" · ");
    info.append(name, meta);
    const status = document.createElement("select");
    status.className = "attendance-status";
    status.dataset.attendanceUser = member.username;
    status.replaceChildren(
      optionElement("", "Unmarked"),
      optionElement("present", "Present"),
      optionElement("absent", "Absent"),
      optionElement("late", "Late"),
      optionElement("excused", "Excused")
    );
    status.value = member.status || "";
    status.addEventListener("change", () => {
      member.status = status.value;
      row.dataset.status = status.value || "unmarked";
      renderModeratorAttendanceSummaryOnly();
    });
    const note = document.createElement("input");
    note.className = "attendance-note";
    note.dataset.attendanceNote = member.username;
    note.maxLength = 180;
    note.placeholder = "Note";
    note.value = member.note || "";
    note.addEventListener("input", () => {
      member.note = note.value;
    });
    row.append(info, status, note);
    els.moderatorAttendanceList.append(row);
  });
}

function renderModeratorAttendanceSummaryOnly() {
  if (!els.moderatorAttendanceSummary) return;
  const members = Array.isArray(state.moderatorAttendance.members) ? state.moderatorAttendance.members : [];
  const counts = members.reduce((acc, member) => {
    const status = member.status || "unmarked";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});
  els.moderatorAttendanceSummary.textContent = members.length
    ? `${members.length} member${members.length === 1 ? "" : "s"} · present ${counts.present || 0} · absent ${counts.absent || 0} · late ${counts.late || 0} · excused ${counts.excused || 0}`
    : "No members in this room";
}

async function loadModeratorAttendance(options = {}) {
  if (!isModerator() || hasBuiltInControlAccess()) return;
  const roomId = els.moderatorAttendanceRoom ? els.moderatorAttendanceRoom.value : state.moderatorAttendance.roomId;
  const date = els.moderatorAttendanceDate ? els.moderatorAttendanceDate.value : state.moderatorAttendance.date || localInputDate();
  if (!roomId || !date) return;
  state.moderatorAttendance = { ...state.moderatorAttendance, roomId, date, loading: true };
  renderModeratorAttendanceRows();
  try {
    const data = await api(`/api/moderation/attendance?roomId=${encodeURIComponent(roomId)}&date=${encodeURIComponent(date)}`);
    state.moderatorAttendance = {
      roomId,
      date: data.date || date,
      members: data.members || [],
      updatedAt: data.updatedAt || "",
      updatedBy: data.updatedBy || "",
      loading: false,
      loadedKey: `${roomId}:${data.date || date}`,
    };
    renderModeratorAttendanceRows();
    if (!options.silent) notify("Attendance loaded");
  } catch (error) {
    state.moderatorAttendance.loading = false;
    renderModeratorAttendanceRows();
    notify(error.message || "Could not load attendance");
  }
}

async function saveModeratorAttendance(event) {
  if (event) event.preventDefault();
  if (!isModerator() || hasBuiltInControlAccess()) return notify("Moderator access required");
  const roomId = els.moderatorAttendanceRoom ? els.moderatorAttendanceRoom.value : state.moderatorAttendance.roomId;
  const date = els.moderatorAttendanceDate ? els.moderatorAttendanceDate.value : state.moderatorAttendance.date || localInputDate();
  const members = Array.isArray(state.moderatorAttendance.members) ? state.moderatorAttendance.members : [];
  const records = members.map((member) => ({
    username: member.username,
    status: member.status || "",
    note: member.note || "",
  }));
  try {
    if (els.saveModeratorAttendanceButton) els.saveModeratorAttendanceButton.disabled = true;
    const data = await api("/api/moderation/attendance", {
      method: "POST",
      json: { roomId, date, records },
    });
    state.moderatorAttendance = {
      roomId,
      date: data.date || date,
      members: data.members || [],
      updatedAt: data.updatedAt || "",
      updatedBy: data.updatedBy || "",
      loading: false,
      loadedKey: `${roomId}:${data.date || date}`,
    };
    renderModeratorAttendanceRows();
    notify("Attendance saved");
  } catch (error) {
    notify(error.message || "Could not save attendance");
  } finally {
    if (els.saveModeratorAttendanceButton) els.saveModeratorAttendanceButton.disabled = false;
  }
}

function localInputDate() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function renderModeratorAuditLogs() {
  const allowed = canViewAuditLogs();
  if (els.moderatorAuditPanel) els.moderatorAuditPanel.classList.toggle("hidden", !allowed);
  if (!els.moderatorAuditList || !allowed) return;
  els.moderatorAuditList.replaceChildren();
  const records = [...(state.logs || []), ...(state.moderationLogs || [])]
    .sort((left, right) => String(right.createdAt || "").localeCompare(String(left.createdAt || "")))
    .slice(0, 120);
  if (!records.length) {
    els.moderatorAuditList.append(emptyBlock("No audit activity yet"));
    return;
  }
  records.forEach((entry) => {
    const details = entry.details && typeof entry.details === "object"
      ? Object.entries(entry.details).slice(0, 3).map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : String(value)}`)
      : [];
    els.moderatorAuditList.append(adminCard(entry.action || "event", entry.actor || "system", [
      entry.target || "",
      entry.note || "",
      ...details,
      formatDate(entry.createdAt),
    ].filter(Boolean)));
  });
}

async function searchModeratorAccounts(event) {
  event.preventDefault();
  if (!isPermanentAdmin() && !canUseModeratorCapability("strikes") && !canUseModeratorCapability("member-actions")) return notify("Owner admin has not granted account moderation access");
  const query = els.moderatorAccountSearch.value.trim();
  if (query.length < 2) return notify("Enter at least two characters");
  try {
    els.moderatorAccountSearchButton.disabled = true;
    const data = await api(`/api/moderation/accounts?q=${encodeURIComponent(query)}`);
    state.moderatorAccounts = data.users || [];
    renderModeratorStrikeAccounts();
  } catch (error) {
    notify(error.message);
  } finally {
    els.moderatorAccountSearchButton.disabled = false;
  }
}

function renderModeratorStrikeAccounts() {
  if (!els.moderatorAccountList) return;
  const canStrike = canUseModeratorCapability("strikes");
  const canActOnMembers = canUseModeratorCapability("member-actions");
  if (!isPermanentAdmin() && !canStrike && !canActOnMembers) {
    els.moderatorAccountList.replaceChildren();
    return;
  }
  els.moderatorAccountList.replaceChildren();
  if (!state.moderatorAccounts.length) {
    els.moderatorAccountList.append(emptyBlock("Search for an account to moderate."));
    return;
  }
  state.moderatorAccounts.forEach((account) => {
    const card = adminCard(account.username, `${account.strikeCount || 0} strikes`, [
      `Role ${account.role || "member"}`,
      account.grade ? `Grade ${account.grade}` : "",
      renderStrikeSummary(account.strikes),
    ].filter(Boolean));
    const actions = document.createElement("div");
    actions.className = "account-actions";
    if (canStrike) {
      actions.append(accountButton("Issue strike", () => issueStrike(account.username)));
      if (account.strikeCount) {
        const latestStrike = Array.isArray(account.strikes) ? account.strikes[account.strikes.length - 1] : null;
        if (latestStrike && latestStrike.id) actions.append(accountButton("Remove latest strike", () => removeAccountStrikes(account.username, latestStrike.id)));
        actions.append(accountButton("Clear all strikes", () => removeAccountStrikes(account.username, "", true)));
      }
    }
    if (canActOnMembers) {
      actions.append(
        accountButton("Mute 15m", () => moderateMemberAction(account.username, "mute")),
        accountButton("Ban 1h", () => moderateMemberAction(account.username, "ban")),
        accountButton("Kick", () => moderateMemberAction(account.username, "kick"))
      );
    }
    if (account.canDelete) actions.append(accountButton("Delete account", () => deleteUser(account.username)));
    card.append(actions);
    els.moderatorAccountList.append(card);
  });
}

async function issueStrike(username) {
  const details = await requestStrikeDetails(username);
  if (!details) return;
  try {
    const data = await api("/api/moderation/strikes", { method: "POST", json: { username, reason: details.reason, severity: details.severity } });
    state.moderatorAccounts = state.moderatorAccounts.map((entry) => entry.username === username ? data.user : entry);
    if (isOwner()) state.users = state.users.map((entry) => entry.username === username ? { ...entry, ...data.user } : entry);
    renderModeratorStrikeAccounts();
    renderUsers();
    const seriousNote = data.seriousAlertSent ? " Serious strike email sent." : "";
    notify(data.thresholdReset ? `${username} reached three strikes: email sent and strikes reset.${seriousNote}` : `${username} now has ${data.user.strikeCount} strikes.${seriousNote}`);
  } catch (error) {
    notify(error.message);
  }
}

function requestStrikeDetails(username) {
  return new Promise((resolve) => {
    let selectedSeverity = "bad";
    const overlay = document.createElement("div");
    overlay.className = "strike-modal-backdrop";
    const modal = document.createElement("section");
    modal.className = "strike-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", `Issue strike for ${username}`);

    const title = document.createElement("h3");
    title.textContent = `Issue strike for ${username}`;
    const helper = document.createElement("p");
    helper.textContent = "Enter seriousness level";

    const colorRow = document.createElement("div");
    colorRow.className = "strike-color-picker";
    const choices = [
      ["not-serious", "Green", "Not serious"],
      ["bad", "Yellow", "Serious"],
      ["serious", "Red", "Requires immediate attention"],
    ].map(([value, color, label]) => {
      const option = document.createElement("div");
      option.className = "strike-color-option";
      const button = document.createElement("button");
      button.type = "button";
      button.className = `strike-color-choice strike-${value}`;
      button.dataset.severity = value;
      button.setAttribute("aria-pressed", value === selectedSeverity ? "true" : "false");
      button.setAttribute("aria-label", `${color}: ${label}`);
      const dot = document.createElement("span");
      dot.className = "strike-color-dot";
      const text = document.createElement("span");
      text.textContent = color;
      const small = document.createElement("small");
      small.textContent = label;
      button.append(dot);
      option.append(button, text, small);
      button.addEventListener("click", () => {
        selectedSeverity = value;
        choices.forEach((entry) => entry.button.setAttribute("aria-pressed", entry.button === button ? "true" : "false"));
      });
      return { button, option };
    });
    colorRow.append(...choices.map((entry) => entry.option));

    const reason = document.createElement("textarea");
    reason.className = "strike-reason-input";
    reason.maxLength = 240;
    reason.placeholder = "Reason for strike";
    reason.setAttribute("aria-label", "Strike reason");

    const actions = document.createElement("div");
    actions.className = "strike-modal-actions";
    const cancel = accountButton("Cancel", () => close(null));
    const submit = accountButton("Issue strike", () => {
      const cleanReason = reason.value.trim();
      if (!cleanReason) {
        notify("Add a strike reason");
        reason.focus();
        return;
      }
      close({ severity: selectedSeverity, reason: cleanReason });
    });
    submit.classList.add("primary-button");
    actions.append(cancel, submit);

    const close = (value) => {
      document.removeEventListener("keydown", onKeyDown);
      overlay.remove();
      resolve(value);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") close(null);
    };
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) close(null);
    });
    document.addEventListener("keydown", onKeyDown);

    modal.append(title, helper, colorRow, reason, actions);
    overlay.append(modal);
    document.body.append(overlay);
    reason.focus();
  });
}

function normalizeStrikeSeverityInput(value) {
  const clean = String(value || "").trim().toLowerCase().replace(/_/g, "-");
  if (["serious", "red", "high", "major"].includes(clean)) return "serious";
  if (["bad", "yellow", "medium"].includes(clean)) return "bad";
  if (["not serious", "not-serious", "not-bad", "green", "low", "minor"].includes(clean)) return "not-serious";
  return "";
}

function strikeSeverityLabel(value) {
  const severity = normalizeStrikeSeverityInput(value) || "bad";
  if (severity === "serious") return "Red - requires immediate attention";
  if (severity === "not-serious") return "Green - not serious";
  return "Yellow - serious";
}

function strikeSeverityClass(value) {
  return `strike-${normalizeStrikeSeverityInput(value) || "bad"}`;
}

function renderStrikeSummary(strikes) {
  const recent = Array.isArray(strikes) ? strikes.slice(-3).reverse() : [];
  if (!recent.length) return null;
  const list = document.createElement("div");
  list.className = "strike-list";
  recent.forEach((strike) => {
    const chip = document.createElement("span");
    chip.className = `strike-chip ${strikeSeverityClass(strike && strike.severity)}`;
    chip.textContent = `${strikeSeverityLabel(strike && strike.severity)}: ${strike && strike.reason ? strike.reason : "Strike"}`;
    chip.title = `${formatDate(strike && strike.createdAt)}${strike && strike.issuedBy ? ` by ${strike.issuedBy}` : ""}`;
    list.append(chip);
  });
  return list;
}

async function removeAccountStrikes(username, strikeId = "", all = false) {
  if (!canUseModeratorCapability("strikes")) return notify("Owner admin has not granted strike access");
  if (all && !window.confirm(`Clear every active strike for ${username}?`)) return;
  try {
    const data = await api("/api/moderation/strikes/remove", { method: "POST", json: { username, strikeId, all } });
    state.moderatorAccounts = state.moderatorAccounts.map((entry) => entry.username === username ? data.user : entry);
    if (isOwner()) state.users = state.users.map((entry) => entry.username === username ? { ...entry, ...data.user } : entry);
    renderModeratorStrikeAccounts();
    renderUsers();
    notify(all ? `Cleared ${data.removed} strikes for ${username}` : `Removed one strike from ${username}`);
  } catch (error) {
    notify(error.message);
  }
}

async function moderateMemberAction(username, action) {
  if (!canUseModeratorCapability("member-actions")) return notify("Owner admin has not granted member-action access");
  const reason = window.prompt(`${action === "kick" ? "Reason for kicking" : `Reason for ${action}ing`} ${username}`) || "";
  if (!reason.trim()) return;
  const endpoint = action === "kick" ? "/api/users/kick" : `/api/users/${action}`;
  const payload = action === "kick"
    ? { username, reason: reason.trim() }
    : { username, minutes: action === "ban" ? 60 : 15, reason: reason.trim() };
  try {
    const data = await api(endpoint, { method: "POST", json: payload });
    if (data.users) state.users = data.users;
    renderUsers();
    notify(action === "kick" ? `${username} was kicked` : `${username} was ${action}ed`);
  } catch (error) {
    notify(error.message);
  }
}

function currentFeatureScheduleEditor() {
  return {
    id: els.featureScheduleId ? els.featureScheduleId.value : "",
    startTime: normalizeScheduleTime(els.featureScheduleStartTime ? els.featureScheduleStartTime.value : ""),
    endTime: normalizeScheduleTime(els.featureScheduleEndTime ? els.featureScheduleEndTime.value : ""),
    days: normalizeScheduleDays(Array.from(document.querySelectorAll('input[name="featureScheduleDay"]:checked')).map((input) => input.value)),
    repeats: els.featureScheduleRepeats ? els.featureScheduleRepeats.checked : true,
  };
}

function normalizeFeatureSchedules(schedules) {
  return (Array.isArray(schedules) ? schedules : [])
    .map((schedule) => ({
      id: String(schedule.id || ""),
      startTime: normalizeScheduleTime(schedule.startTime),
      endTime: normalizeScheduleTime(schedule.endTime),
      days: normalizeScheduleDays(schedule.days),
      repeats: schedule.repeats !== false,
      roomId: String(schedule.roomId || ""),
      roles: Array.isArray(schedule.roles) ? schedule.roles : [],
      reason: String(schedule.reason || ""),
      disabledBy: String(schedule.disabledBy || ""),
    }))
    .filter((schedule) => schedule.id && schedule.startTime && schedule.endTime && schedule.days.length);
}

function editFeatureSchedule(feature, schedule) {
  if (els.featureName) els.featureName.value = feature;
  if (els.featureScheduleId) els.featureScheduleId.value = schedule.id || "";
  if (els.featureScheduleStartTime) els.featureScheduleStartTime.value = schedule.startTime || "";
  if (els.featureScheduleEndTime) els.featureScheduleEndTime.value = schedule.endTime || "";
  if (els.featureScheduleRepeats) els.featureScheduleRepeats.checked = schedule.repeats !== false;
  if (els.featureLockRoom) els.featureLockRoom.value = schedule.roomId || "";
  if (els.featureLockRoles) els.featureLockRoles.value = Array.isArray(schedule.roles) && schedule.roles.length ? schedule.roles.join(", ") : "member";
  if (els.featureReason) els.featureReason.value = schedule.reason || "";
  document.querySelectorAll('input[name="featureScheduleDay"]').forEach((input) => {
    input.checked = Array.isArray(schedule.days) && schedule.days.includes(input.value);
  });
  if (els.saveFeatureLockButton) els.saveFeatureLockButton.textContent = "Update screen-time schedule";
  if (els.cancelFeatureScheduleEditButton) els.cancelFeatureScheduleEditButton.classList.remove("hidden");
  notify("Editing screen-time schedule");
}

function resetFeatureScheduleEditor() {
  if (els.featureScheduleId) els.featureScheduleId.value = "";
  if (els.featureScheduleStartTime) els.featureScheduleStartTime.value = "";
  if (els.featureScheduleEndTime) els.featureScheduleEndTime.value = "";
  if (els.featureScheduleRepeats) els.featureScheduleRepeats.checked = true;
  document.querySelectorAll('input[name="featureScheduleDay"]').forEach((input) => {
    input.checked = false;
  });
  if (els.saveFeatureLockButton) els.saveFeatureLockButton.textContent = "Save screen-time lock";
  if (els.cancelFeatureScheduleEditButton) els.cancelFeatureScheduleEditButton.classList.add("hidden");
}

async function removeFeatureSchedule(feature, scheduleId) {
  if (!scheduleId) return;
  try {
    const data = await api("/api/features/lock", {
      method: "POST",
      json: { feature, removeScheduleId: scheduleId },
    });
    state.settings = data.settings || state.settings;
    renderAll();
    notify("Screen-time schedule removed");
  } catch (error) {
    notify(error.message);
  }
}

function renderFeatureLockControls() {
  if (!els.featureLockRoom) return;
  const current = els.featureLockRoom.value || "";
  const moderatorOnly = isModerator() && !isDev();
  const permittedModeratorFeatures = new Set(["messages", "dms", "secret", "files", "docs", "browser", "screen", "rooms", "friends", "profiles", "voice", "invites", "moderation", "store", "chess"]);
  if (els.featureName) {
    Array.from(els.featureName.options).forEach((option) => {
      option.hidden = moderatorOnly && !permittedModeratorFeatures.has(option.value);
      option.disabled = moderatorOnly && !permittedModeratorFeatures.has(option.value);
    });
    if (moderatorOnly && els.featureName.selectedOptions[0] && els.featureName.selectedOptions[0].disabled) {
      els.featureName.value = "messages";
    }
  }
  const options = moderatorOnly ? [] : [new Option("All rooms / global", "")];
  (state.rooms || []).forEach((room) => {
    const option = new Option(room.name || room.id, room.id);
    options.push(option);
  });
  els.featureLockRoom.replaceChildren(...options);
  els.featureLockRoom.value = options.some((option) => option.value === current) ? current : "";
  if (els.featureLockRoles) {
    if (moderatorOnly) els.featureLockRoles.value = "member";
    else if (!els.featureLockRoles.value) els.featureLockRoles.value = "member";
    els.featureLockRoles.disabled = moderatorOnly;
  }
  if (els.featureLockRolesLabel) els.featureLockRolesLabel.classList.toggle("hidden", moderatorOnly);
  if (els.classExemptionControls) els.classExemptionControls.classList.toggle("hidden", !moderatorOnly);
  if (els.featureLockScopeNote) {
    els.featureLockScopeNote.textContent = moderatorOnly
      ? "This rule applies to every member in the selected room."
      : "Set feature access rules and recurring screen-time windows.";
  }
  if (moderatorOnly && els.featureLockRoom && !els.featureLockRoom.value && state.rooms[0]) {
    els.featureLockRoom.value = state.rooms[0].id || "";
  }
}

function syncSearchedAccountDetails(visibleUsers) {
  const term = String(state.accountSearch || "").trim().toLowerCase();
  if (!term || state.selectedAccountDetails) return;
  const exact = visibleUsers.find((user) => {
    const contact = typeof user.contact === "object" && user.contact ? user.contact : {};
    const values = [
      user.username,
      user.displayName,
      user.email || contact.email,
      user.phone || contact.phone,
      user.contact,
    ].filter(Boolean).map((value) => String(value).toLowerCase());
    return values.includes(term);
  });
  const fuzzy = exact || visibleUsers.find((user) => userMatchesAccountSearch(user, term));
  if (fuzzy) state.selectedAccountDetails = fuzzy.username;
}

function openAccountDetails(username) {
  state.selectedAccountDetails = username;
  state.accountDetailFiles = { username, files: [], loading: true, error: "" };
  renderAccountDetails();
  loadAccountDetailFiles(username);
  if (els.accountDetailPanel) els.accountDetailPanel.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function openAccountDetailTab(username) {
  const target = String(username || state.selectedAccountDetails || "").trim();
  if (!target) return notify("Choose or search an account first");
  window.open(`/account-details.html?user=${encodeURIComponent(target)}`, "_blank", "noopener");
}

function openSelectedAccountDetailTab() {
  openAccountDetailTab(state.selectedAccountDetails);
}

async function loadAccountDetailFiles(username) {
  if (!isOwner() || !username) return;
  const target = String(username || "");
  try {
    const data = await api(`/api/users/files?username=${encodeURIComponent(target)}`);
    if (state.selectedAccountDetails !== target) return;
    state.accountDetailFiles = { username: target, files: data.files || [], loading: false, error: "" };
  } catch (error) {
    if (state.selectedAccountDetails !== target) return;
    state.accountDetailFiles = { username: target, files: [], loading: false, error: error.message || "Could not load files" };
  }
  renderAccountDetails();
}

function renderAccountDetails() {
  if (!els.accountDetailPanel || !isOwner()) return;
  const username = state.selectedAccountDetails || "";
  const user = state.users.find((entry) => entry.username === username);
  els.accountDetailPanel.classList.toggle("hidden", !user);
  if (!user) return;
  if (els.accountDetailTitle) els.accountDetailTitle.textContent = `${user.username} details`;
  if (els.accountDetailSubtitle) els.accountDetailSubtitle.textContent = `${user.role || "member"}${user.grade ? ` - Grade ${user.grade}` : ""}`;
  if (els.wipeAccountBrowserHistoryButton) els.wipeAccountBrowserHistoryButton.disabled = !user;
  if (els.openAccountDetailTabButton) els.openAccountDetailTabButton.disabled = !user;
  els.accountDetailBody.replaceChildren();
  const contact = typeof user.contact === "object" && user.contact ? user.contact : {};
  const profile = state.profiles[user.username] || {};
  const accountEmail = user.email || contact.email || "";
  const identityLines = [
    user.displayName || profile.displayName ? `Name ${user.displayName || profile.displayName}` : "",
    `Username ${user.username}`,
    `Role ${user.role || "member"}`,
    user.grade ? `Grade ${user.grade}` : "No grade",
    emailLineNode("Email", accountEmail),
    user.phone || contact.phone ? `Phone ${user.phone || contact.phone}` : "No phone saved",
    user.contact && typeof user.contact === "string" ? `Contact ${user.contact}` : "",
    `Created ${formatDate(user.createdAt) || "-"}`,
    user.createdBy ? `Created by ${user.createdBy}` : "",
  ];
  els.accountDetailBody.append(adminCard("Account", user.banned ? "Banned" : "Active", identityLines));

  const accessLines = [
    `Persistent login ${effectivePersistentForUser(user) ? "allowed" : "off"}`,
    `Persistent reason ${persistentReasonForUser(user)}`,
    `Per-account override ${user.allowPersistentLogin ? "on" : "off"}`,
    user.lastLoginAt ? `Last login ${formatDate(user.lastLoginAt)}` : "No login recorded",
    user.mostLoggedInIp ? `Most used login IP ${user.mostLoggedInIp}` : "No repeated login IP recorded",
    user.lastLoginIp ? `Latest IP ${user.lastLoginIp}` : "No IP recorded",
    user.lastLoginDevice ? `Latest device ${user.lastLoginDevice}` : "No device recorded",
    user.lastLoginApproximateLocation ? `Approx location ${formatApproxLocation(user.lastLoginApproximateLocation)}` : "",
    user.bannedUntil ? `Ban until ${formatDate(user.bannedUntil)}` : "",
    user.banReason ? `Ban reason ${user.banReason}` : "",
  ];
  els.accountDetailBody.append(adminCard("Access and device", user.role || "member", accessLines));
  els.accountDetailBody.append(loginHistoryCard(user));

  const history = browserHistoryForUser(user.username);
  const userReports = reportsForUser(user.username);
  const reportLines = [
    `Total reports involving this account ${userReports.length}`,
    `Active reports ${userReports.filter((report) => !reportClosed(report)).length}`,
    userReports[0] ? `Latest ${formatDate(userReports[0].createdAt)}` : "No reports saved for this account",
  ];
  const reportCard = adminCard("Reports involving account", String(userReports.length), reportLines);
  if (userReports.length) {
    const actions = document.createElement("div");
    actions.className = "account-actions";
    actions.append(accountButton("Wipe this user's reports", () => wipeReportsForAccount(user.username)));
    reportCard.append(actions);
  }
  els.accountDetailBody.append(reportCard);
  userReports.slice(0, 8).forEach((report) => {
    els.accountDetailBody.append(adminCard(`${report.status || "open"} report`, report.targetType || "message", [
      `Reported by ${report.reporter || "unknown"}`,
      report.targetSender ? `Message from ${report.targetSender}` : "Message sender unknown",
      report.reason ? `Reason ${report.reason}` : "",
      report.targetText ? `Message ${report.targetText}` : "",
      `Created ${formatDate(report.createdAt)}`,
    ].filter(Boolean)));
  });
  els.accountDetailBody.append(accountUploadedFilesCard(user.username));
  if (!history.length) {
    els.accountDetailBody.append(adminCard("Recent browser/search history", "Empty", ["No Inner Browser opens logged for this account."]));
    return;
  }
  history.forEach((entry) => {
    const details = entry.details || {};
    const lines = [
      details.query ? `Search ${details.query}` : "",
      details.url ? `URL ${details.url}` : "",
      details.host ? `Host ${details.host}` : "",
      entry.ip ? `IP ${entry.ip}` : "",
      entry.userAgent ? `Device ${entry.userAgent}` : "",
      `Opened ${formatDate(entry.createdAt)}`,
    ];
    els.accountDetailBody.append(adminCard(details.query ? "Browser search" : "Browser open", details.host || "history", lines));
  });
}

function accountUploadedFilesCard(username) {
  const holder = document.createElement("article");
  holder.className = "account-card account-files-card";
  const title = document.createElement("strong");
  const fileState = state.accountDetailFiles || {};
  const files = fileState.username === username && Array.isArray(fileState.files) ? fileState.files : [];
  title.textContent = fileState.loading && fileState.username === username
    ? "Uploaded files loading"
    : `Uploaded files (${files.length})`;
  holder.append(title);
  if (fileState.error && fileState.username === username) {
    holder.append(textNode(fileState.error));
    return holder;
  }
  if (fileState.loading && fileState.username === username) {
    holder.append(textNode("Loading this user's uploads, including private files."));
    return holder;
  }
  if (!files.length) {
    holder.append(textNode("No uploads saved for this account."));
    return holder;
  }
  const list = document.createElement("div");
  list.className = "account-file-list";
  files
    .slice()
    .sort((a, b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0))
    .forEach((file) => {
      const row = document.createElement("div");
      row.className = "account-file-row";
      const info = document.createElement("div");
      info.className = "account-file-info";
      const name = document.createElement("strong");
      name.textContent = file.originalName || "File";
      const meta = document.createElement("span");
      meta.textContent = [
        file.private ? "Private" : file.category || "file",
        file.kind || "",
        formatBytes(file.size),
        formatDate(file.createdAt),
        file.releaseAt ? `release ${formatDate(file.releaseAt)}` : "",
      ].filter(Boolean).join(" - ");
      info.append(name, meta);
      const actions = document.createElement("div");
      actions.className = "account-actions";
      const open = document.createElement("a");
      open.className = "ghost-light-button compact-button";
      open.href = file.url;
      open.target = "_blank";
      open.rel = "noopener";
      open.textContent = "Open";
      const download = accountButton("Download", () => downloadUrl(downloadableUrl(file.url), file.originalName || "file"));
      const remove = accountButton("Delete", () => deleteFile(file.id));
      actions.append(open, download, remove);
      row.append(info, actions);
      list.append(row);
    });
  holder.append(list);
  return holder;
}

function browserHistoryForUser(username) {
  const current = String(username || "").toLowerCase();
  return (state.logs || [])
    .filter((log) => String(log.actor || "").toLowerCase() === current && String(log.action || "") === "browser.open")
    .sort((a, b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0))
    .slice(0, 25);
}

function loginHistoryCard(user) {
  const history = Array.isArray(user.loginHistory) ? user.loginHistory.slice(0, 10) : [];
  const card = document.createElement("article");
  card.className = "account-card";
  const uniqueIps = Array.from(new Set(history.map((entry) => String(entry.ip || "").trim()).filter(Boolean)));
  if (history.length && uniqueIps.length <= 1) {
    card.append(textNode(`Last ${history.length} login${history.length === 1 ? "" : "s"} used ${uniqueIps[0] || "the same IP"}.`));
    return card;
  }
  const details = document.createElement("details");
  details.className = "login-history-details";
  const summary = document.createElement("summary");
  summary.textContent = history.length ? `Last ${history.length} login IPs and devices` : "Last 10 login IPs and devices";
  details.append(summary);
  if (!history.length) {
    details.append(textNode("No previous login history has been recorded yet."));
  } else {
    const list = document.createElement("div");
    list.className = "account-meta";
    history.forEach((entry) => {
      const location = entry.approximateLocation ? ` - ${formatApproxLocation(entry.approximateLocation)}` : "";
      list.append(textNode(`${formatDate(entry.loggedInAt)} - ${entry.ip || "IP unknown"} - ${entry.device || "Device unknown"}${location}`));
    });
    details.append(list);
  }
  card.append(details);
  return card;
}

async function wipeSelectedAccountBrowserHistory() {
  if (!isOwner()) return notify("Admin access required");
  const username = state.selectedAccountDetails || "";
  if (!username) return notify("Choose an account first");
  if (!window.confirm(`Wipe Inner Browser history for ${username}?`)) return;
  const confirm = window.prompt("Type WIPE to clear this user's browser history") || "";
  try {
    const data = await api("/api/browser/history/wipe", {
      method: "POST",
      json: { username, confirm },
    });
    state.logs = data.logs || state.logs.filter((log) => !(String(log.actor || "").toLowerCase() === username.toLowerCase() && String(log.action || "") === "browser.open"));
    renderLogs();
    renderAccountDetails();
    notify("Browser history wiped");
  } catch (error) {
    notify(error.message);
  }
}

function activeReports() {
  return (state.reports || []).filter((report) => !reportClosed(report));
}

function maybeAlertReportThreshold(previousCount, currentCount) {
  if (!isModerator() || currentCount < 3 || currentCount <= previousCount) return;
  const previousBucket = Math.floor(Math.max(0, previousCount) / 3);
  const currentBucket = Math.floor(currentCount / 3);
  if (currentBucket <= previousBucket && currentCount !== 3) return;
  state.lastReportAlertCount = currentCount;
  notify(`URGENT: ${currentCount} active reports need review`);
  showLiveAlert(`${currentCount} active reports need review`, { title: "Moderation alert" });
}

function reportClosed(report) {
  return ["done", "closed", "resolved", "dismissed"].includes(String(report && report.status || "").toLowerCase());
}

function reportsForUser(username) {
  const target = String(username || "").toLowerCase();
  if (!target) return [];
  return (state.reports || [])
    .filter((report) => [report.reporter, report.targetSender, report.updatedBy].some((value) => String(value || "").toLowerCase() === target))
    .sort((a, b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0));
}

async function wipeReportsForAccount(username) {
  if (!isOwner()) return notify("Admin access required");
  if (!window.confirm(`Wipe all reports involving ${username}?`)) return;
  try {
    const data = await api("/api/wipe/reports", {
      method: "POST",
      json: { confirm: "WIPE", username },
    });
    state.reports = data.reports || [];
    renderReports();
    renderAccountDetails();
    renderDashboard();
    notify("Account reports wiped");
  } catch (error) {
    notify(error.message);
  }
}

function renderFeatureVisibility() {
  if (!els.featureVisibilityList || !isOwner()) return;
  const feature = els.visibilityFeatureName ? els.visibilityFeatureName.value || "messages" : "messages";
  const rules = state.settings.featureVisibility || {};
  const current = rules[feature] || { hidden: false, allowedUsers: [] };
  if (els.visibilityHidden) els.visibilityHidden.checked = Boolean(current.hidden);
  if (els.visibilityAllowedUsers && document.activeElement !== els.visibilityAllowedUsers) {
    els.visibilityAllowedUsers.value = Array.isArray(current.allowedUsers) ? current.allowedUsers.join(", ") : "";
  }
  els.featureVisibilityList.replaceChildren();
  const visibleRules = Object.entries(rules).filter(([, rule]) => rule && (rule.hidden || (rule.allowedUsers || []).length));
  if (!visibleRules.length) {
    els.featureVisibilityList.append(emptyBlock("No hidden tab rules"));
    return;
  }
  visibleRules.forEach(([name, rule]) => {
    els.featureVisibilityList.append(adminCard(featureLabel(name), rule.hidden ? "Hidden" : "Visible", [
      (rule.allowedUsers || []).length ? `Allowed: ${(rule.allowedUsers || []).join(", ")}` : "No allowed users",
    ]));
  });
}

function renderSecretMessaging() {
  if (!els.secretMessagingForm) return;
  const admin = isOwner();
  els.secretMessagingForm.classList.toggle("hidden", !admin);
  if (!admin) return;
  const allowed = state.settings.secretMessaging && Array.isArray(state.settings.secretMessaging.allowedUsers)
    ? state.settings.secretMessaging.allowedUsers
    : [];
  setInputIfNotFocused(els.secretMessagingUsers, allowed.join(", "));
}

function renderPaywalls() {
  if (!els.paywallList || !isOwner()) return;
  const items = state.store.items || [];
  if (els.paywallItemId) {
    const previous = els.paywallItemId.value;
    els.paywallItemId.replaceChildren(
      optionElement("", "Choose a Store item"),
      ...items.map((item) => optionElement(item.id, `${item.name} - ${formatMoney(item.priceCents, item.currency)}`))
    );
    els.paywallItemId.value = previous;
  }
  const feature = els.paywallFeatureName ? els.paywallFeatureName.value || "messages" : "messages";
  const rules = state.settings.paywalls || {};
  const current = rules[feature] || { enabled: false, itemId: "", message: "" };
  if (els.paywallEnabled) els.paywallEnabled.checked = Boolean(current.enabled);
  if (els.paywallItemId && current.itemId) els.paywallItemId.value = current.itemId;
  if (els.paywallMessage && document.activeElement !== els.paywallMessage) els.paywallMessage.value = current.message || "";
  els.paywallList.replaceChildren();
  const visibleRules = Object.entries(rules).filter(([, rule]) => rule && (rule.enabled || rule.itemId));
  if (!visibleRules.length) {
    els.paywallList.append(emptyBlock("No paywalls"));
    return;
  }
  visibleRules.forEach(([name, rule]) => {
    const item = items.find((entry) => entry.id === rule.itemId);
    els.paywallList.append(adminCard(featureLabel(name), rule.enabled ? "Enabled" : "Off", [
      item ? `Pass: ${item.name}` : "No Store item selected",
      rule.message || "",
    ].filter(Boolean)));
  });
}

function renderRoomManager() {
  if (!els.roomManagerList) return;
  els.roomManagerList.replaceChildren();
  state.rooms.forEach((room) => {
    const item = document.createElement("article");
    item.className = "account-card";
    const head = document.createElement("div");
    head.className = "account-head";
    const name = document.createElement("strong");
    name.textContent = room.name;
    const badge = document.createElement("span");
    badge.className = "tag";
    badge.textContent = room.id === "main" ? "Main" : "Side";
    head.append(name, badge);

    const meta = document.createElement("div");
    meta.className = "account-meta";
    meta.append(textNode(`${room.icon || "#"} ${room.category || "General"} - ${room.theme || "system"}`));
    meta.append(textNode(`Created ${formatDate(room.createdAt) || "-"}`));
    if (room.createdBy) meta.append(textNode(`By ${room.createdBy}`));
    meta.append(textNode(room.private ? "Private room" : "Public room"));
    if (room.inviteOnly) meta.append(textNode("Invite only"));
    if (room.requiresPassword) meta.append(textNode("Password protected"));
    if (Array.isArray(room.allowedUsers) && room.allowedUsers.length) meta.append(textNode(`Allowed ${room.allowedUsers.join(", ")}`));

    const actions = document.createElement("div");
    actions.className = "account-actions";
    const open = accountButton("Open", () => {
      state.selectedRoomId = room.id;
      renderRooms();
      showView("messages");
      renderMessages();
    });
    const edit = accountButton("Edit", () => editRoom(room));
    const invite = accountButton("Invite", () => createRoomInvite(room.id, room.name));
    const inviteCode = accountButton("Set invite code", () => createRoomInvite(room.id, room.name, { custom: true }));
    const wipe = accountButton("Wipe messages", () => wipeRoomMessages(room.id, room.name));
    const remove = accountButton("Delete", () => deleteRoom(room.id));
    invite.disabled = room.id === "main";
    inviteCode.disabled = room.id === "main";
    wipe.disabled = false;
    remove.disabled = room.id === "main";
    actions.append(open, edit, invite, inviteCode, wipe, remove);

    item.append(head, meta, actions);
    els.roomManagerList.append(item);
  });
}

const serviceScaleLabels = [
  { key: "messages", title: "Messages", detail: "Render web service + JSON/database writes", baseUsd: 7, provider: "Render", url: "https://render.com/pricing" },
  { key: "dms", title: "DMs", detail: "Render web service + realtime message storage", baseUsd: 4, provider: "Render", url: "https://render.com/pricing" },
  { key: "uploads", title: "Uploads", detail: "Backblaze B2 file storage and bandwidth", baseUsd: 7, provider: "Backblaze B2", url: "https://www.backblaze.com/cloud-storage/pricing" },
  { key: "voice", title: "Voice calls", detail: "TURN/WebRTC relay usage planning", baseUsd: 12, provider: "Open Relay / TURN", url: "https://www.metered.ca/tools/openrelay/" },
  { key: "screen", title: "Screen share", detail: "TURN bandwidth for screen/video streams", baseUsd: 14, provider: "TURN relay", url: "https://www.metered.ca/tools/openrelay/" },
  { key: "notifications", title: "Notifications", detail: "Browser alerts + email provider", baseUsd: 3, provider: "Resend", url: "https://resend.com/pricing" },
  { key: "moderation", title: "Moderation", detail: "Logs, reports, and admin review tools", baseUsd: 4, provider: "Render", url: "https://render.com/pricing" },
  { key: "realtime", title: "Realtime", detail: "WebSocket connection load on Render", baseUsd: 6, provider: "Render", url: "https://render.com/pricing" },
  { key: "domain", title: "Domain", detail: "Custom domain / DNS planning", baseUsd: 1, provider: "Cloudflare / Registrar", url: "https://www.cloudflare.com/products/registrar/" },
];

const usdToInrEstimate = 85;

function defaultServiceScale() {
  return {
    messages: 100,
    dms: 100,
    uploads: 100,
    voice: 100,
    screen: 100,
    notifications: 100,
    moderation: 100,
    realtime: 100,
    domain: 100,
  };
}

function renderServiceScale() {
  if (!els.serviceScaleList) return;
  const admin = isOwner();
  els.serviceScaleForm.classList.toggle("hidden", !admin);
  if (!admin) return;
  const scale = { ...defaultServiceScale(), ...(state.settings.serviceScale || {}) };
  let total = 0;
  els.serviceScaleList.replaceChildren();
  serviceScaleLabels.forEach((service) => {
    const { key, title, detail, baseUsd, provider, url } = service;
    const value = scale[key] || 100;
    const estimatedCost = Math.round((Number(baseUsd || 0) * value) / 100);
    total += estimatedCost;
    const row = document.createElement("label");
    row.className = "scale-row";
    const text = document.createElement("span");
    const labelTitle = document.createElement("strong");
    labelTitle.textContent = title;
    const labelDetail = document.createElement("small");
    labelDetail.textContent = detail;
    const pricing = document.createElement("a");
    pricing.href = url;
    pricing.target = "_blank";
    pricing.rel = "noopener";
    pricing.textContent = `${provider} pricing`;
    const estimate = document.createElement("em");
    estimate.textContent = `Estimate: $${estimatedCost}/mo - Rs ${formatInr(estimatedCost)}/mo`;
    text.append(labelTitle, labelDetail, pricing, estimate);
    const output = document.createElement("b");
    output.textContent = `${value}%`;
    const input = document.createElement("input");
    input.type = "range";
    input.min = "25";
    input.max = "200";
    input.step = "5";
    input.value = String(value);
    input.dataset.scaleKey = key;
    input.addEventListener("input", () => {
      output.textContent = `${input.value}%`;
      renderServiceScaleCostSummary();
    });
    row.append(text, input, output);
    els.serviceScaleList.append(row);
  });
  renderServiceScaleCostSummary(total);
}

function renderServiceScaleCostSummary(presetTotal) {
  if (!els.serviceScaleCostSummary) return;
  const inputs = Array.from(els.serviceScaleList.querySelectorAll("[data-scale-key]"));
  const total = typeof presetTotal === "number"
    ? presetTotal
    : inputs.reduce((sum, input) => {
        const meta = serviceScaleLabels.find((service) => service.key === input.dataset.scaleKey);
        const baseCost = meta ? Number(meta.baseUsd || 0) : 0;
        return sum + Math.round((baseCost * Number(input.value || 100)) / 100);
      }, 0);
  const rupees = formatInr(total);
  els.serviceScaleCostSummary.textContent = `Rough monthly bill: about $${total}/month, around Rs ${rupees}/month. Planning rate: $1 = Rs ${usdToInrEstimate}. Real billing comes from Render, Backblaze B2, Resend, TURN, domain/DNS, and actual usage.`;
  if (els.domainBillSummary) {
    els.domainBillSummary.textContent = `Rough monthly bill for the whole app: about $${total}/month, around Rs ${rupees}/month. Domain alone is estimated around $1/month or Rs ${formatInr(1)}/month, usually billed yearly by your registrar.`;
  }
}

function formatInr(usd) {
  return Math.round(Number(usd || 0) * usdToInrEstimate).toLocaleString("en-IN");
}

function renderAdminDms() {
  if (!els.adminDmList || !isOwner()) return;
  const people = [
    { value: "all", label: "All DMs" },
    ...state.people.map((person) => ({ value: person.username, label: person.username })),
    ...(state.dmGroups || []).map((group) => ({ value: `group:${group.id}`, label: `Group: ${group.name}` })),
  ];
  els.adminDmFilter.replaceChildren(
    ...people.map((entry) => {
      const option = document.createElement("option");
      option.value = entry.value;
      option.textContent = entry.label;
      return option;
    })
  );
  if (!people.some((entry) => entry.value === state.adminDmFilter)) state.adminDmFilter = "all";
  els.adminDmFilter.value = state.adminDmFilter;

  els.adminDmList.replaceChildren();
  const visible =
    state.adminDmFilter === "all"
      ? state.dms
      : state.adminDmFilter.startsWith("group:")
        ? state.dms.filter((dm) => dm.groupId === state.adminDmFilter.slice(6))
        : state.dms.filter((dm) => dm.from === state.adminDmFilter || dm.to === state.adminDmFilter || (dm.participants || []).includes(state.adminDmFilter));

  if (!visible.length) {
    els.adminDmList.append(emptyBlock("No DMs to review"));
    return;
  }

  visible.slice(-250).forEach((dm) => {
    els.adminDmList.append(renderMessageBubble({
      mine: false,
      title: dm.secret ? `Secret DM - ${dmTitle(dm)}` : dmTitle(dm),
      text: dm.text,
      createdAt: dm.createdAt,
      sourceIp: dm.sourceIp,
      attachment: dm.attachment,
      onDelete: () => deleteDm(dm.id),
    }));
  });
}

function renderAdminReadReceipts() {
  if (!els.adminReadReceiptList || !isOwner()) return;
  els.adminReadReceiptList.replaceChildren();
  const entries = Object.entries(state.readReceipts || {})
    .map(([key, value]) => {
      const [context, ...targetParts] = key.split(":");
      const targetId = targetParts.join(":") || "main";
      const readers = Object.entries(value || {})
        .filter(([, seenAt]) => Date.parse(seenAt))
        .sort((a, b) => Date.parse(b[1]) - Date.parse(a[1]));
      return { key, context, targetId, readers };
    })
    .filter((entry) => entry.readers.length)
    .sort((a, b) => Date.parse(b.readers[0][1]) - Date.parse(a.readers[0][1]));

  if (!entries.length) {
    els.adminReadReceiptList.append(emptyBlock("No read receipts yet"));
    return;
  }

  entries.slice(0, 160).forEach((entry) => {
    const label = readReceiptTargetLabel(entry.context, entry.targetId);
    const lines = entry.readers.slice(0, 8).map(([username, seenAt]) => `${username} - ${formatDate(seenAt)}`);
    if (entry.readers.length > 8) lines.push(`${entry.readers.length - 8} more`);
    els.adminReadReceiptList.append(adminCard(label, entry.context, lines));
  });
}

function readReceiptTargetLabel(context, targetId) {
  if (context === "messages") {
    const room = state.rooms.find((entry) => entry.id === targetId);
    return `Room: ${room ? room.name : targetId || "Main"}`;
  }
  if (context === "group") {
    const group = state.dmGroups.find((entry) => entry.id === targetId);
    return `Group DM: ${group ? group.name : targetId}`;
  }
  return `DM: ${targetId || "direct"}`;
}

function renderBackups() {
  if (!els.backupList || !isOwner()) return;
  els.backupList.replaceChildren();
  if (!state.backups.length) {
    els.backupList.append(emptyBlock("No backups yet"));
    return;
  }

  state.backups.forEach((backup) => {
    const item = document.createElement("article");
    item.className = "account-card";
    const head = document.createElement("div");
    head.className = "account-head";
    const name = document.createElement("strong");
    name.textContent = backup.fileName;
    const badge = document.createElement("span");
    badge.className = "tag";
    badge.textContent = formatBytes(backup.size);
    head.append(name, badge);

    const meta = document.createElement("div");
    meta.className = "account-meta";
    meta.append(textNode(`Created ${formatDate(backup.createdAt)}`));

    const actions = document.createElement("div");
    actions.className = "account-actions";
    const download = accountButton("Download", () => {
      downloadUrl(`/api/backups/${encodeURIComponent(backup.fileName)}`, backup.fileName);
    });
    const restore = accountButton("Restore", () => restoreBackup(backup.fileName));
    const remove = accountButton("Delete", () => deleteBackup(backup.fileName));
    actions.append(download, restore, remove);

    item.append(head, meta, actions);
    els.backupList.append(item);
  });
}

function renderAccountRequests() {
  if (!els.accountRequestList || !isOwner()) return;
  els.accountRequestList.replaceChildren();
  if (!state.accountRequests.length) {
    els.accountRequestList.append(emptyBlock("No account requests"));
    return;
  }

  state.accountRequests.slice(0, 150).forEach((request) => {
    const status = request.status || "pending";
    const location = request.location
      ? `${Number(request.location.latitude).toFixed(4)}, ${Number(request.location.longitude).toFixed(4)} accuracy ${Math.round(Number(request.location.accuracy || 0))}m`
      : "No location";
    const card = adminCard(request.username, status, [
      request.displayName ? `Name ${request.displayName}` : "",
      `Requested type ${requestedRoleLabel(request.requestedRole)}`,
      request.grade ? `Grade ${request.grade}` : "",
      request.contact ? `Contact ${request.contact}` : "",
      request.note,
      `Location ${location}`,
      request.sourceIp ? `From ${request.sourceIp}` : "",
      `Requested ${formatDate(request.createdAt)}`,
      request.updatedBy ? `Updated by ${request.updatedBy}` : "",
    ].filter(Boolean));
    const actions = document.createElement("div");
    actions.className = "account-actions";
    const create = accountButton("Create account", () => approveAccountRequest(request.id, request.username, request.requestedRole || "member"));
    const reviewing = accountButton("Reviewing", () => updateAccountRequest(request.id, "reviewing"));
    const decline = accountButton("Decline", () => updateAccountRequest(request.id, "declined"));
    create.disabled = status === "approved";
    actions.append(create, reviewing, decline);
    card.append(actions);
    els.accountRequestList.append(card);
  });
}

function requestedRoleLabel(role) {
  return String(role || "member").toLowerCase() === "moderator" ? "Teacher / moderator" : "Student / member";
}

function renderReports() {
  if (els.reportList && isOwner()) renderReportList(els.reportList);
  if (els.moderatorReportList && canUseModeratorCapability("reports")) renderReportList(els.moderatorReportList);

  if (els.moderationLogList && canViewAuditLogs()) {
    els.moderationLogList.replaceChildren();
    const visibleModerationLogs = filteredModerationLogs();
    if (!state.moderationLogs.length) {
      els.moderationLogList.append(emptyBlock("No moderation logs"));
    } else if (!visibleModerationLogs.length) {
      els.moderationLogList.append(emptyBlock("No moderation logs match those filters"));
    } else {
      visibleModerationLogs.slice(0, 120).forEach((log) => {
        els.moderationLogList.append(adminCard(log.action, log.actor, [
          log.target || "",
          log.note || "",
          formatDate(log.createdAt),
        ].filter(Boolean)));
      });
    }
  }
}

function renderReportList(container) {
  container.replaceChildren();
  const reports = activeReports();
  if (!reports.length) {
    container.append(emptyBlock("No reports"));
    return;
  }
  reports.slice(0, 100).forEach((report) => {
    const card = adminCard(`${report.targetType} ${report.targetId}`, report.status, [
      `Reported by ${report.reporter}`,
      contactLine("Reporter", report.reporterContact),
      report.targetSender ? `Message from ${report.targetSender}` : "Message sender unknown",
      contactLine("Sender", report.targetSenderContact),
      report.targetText ? `Message: ${report.targetText}` : "Message text unavailable",
      report.reason,
      formatDate(report.createdAt),
    ]);
    card.classList.add("report-dashboard-alert");
    const actions = document.createElement("div");
    actions.className = "account-actions";
    actions.append(
      accountButton("Mark seen", () => updateReport(report.id, "reviewing")),
      accountButton("Done", () => updateReport(report.id, "done"))
    );
    card.append(actions);
    container.append(card);
  });
}

function renderLiveIpTracking() {
  if (!els.liveIpList || !isOwner()) return;
  els.liveIpList.replaceChildren();
  const rows = state.liveIpTracking || [];
  if (!rows.length) {
    els.liveIpList.append(emptyBlock("No IP activity yet"));
    return;
  }
  rows.slice(0, 120).forEach((row) => {
    const title = `${row.username || "unknown"}${row.live ? " live" : ""}`;
    els.liveIpList.append(adminCard(title, row.role || "member", [
      row.ip ? `IP ${row.ip}` : "IP unknown",
      row.device ? `Device ${row.device}` : "",
      row.network && row.network.effectiveType ? `Network ${row.network.effectiveType}${row.network.downlink ? `, ${row.network.downlink} Mbps` : ""}` : "",
      row.network && row.network.rtt ? `RTT ${row.network.rtt} ms` : "",
      row.network && row.network.saveData ? "Data saver on" : "",
      row.approximateLocation ? `Approx ${row.approximateLocation.note || row.approximateLocation.ip || JSON.stringify(row.approximateLocation)}` : "",
      row.lastSeenAt ? `Last seen ${formatDate(row.lastSeenAt)}` : "",
      row.source ? `Source ${row.source}` : "",
    ].filter(Boolean)));
  });
}

async function updateReport(id, status) {
  try {
    const data = await api("/api/reports/update", {
      method: "POST",
      json: { id, status },
    });
    state.reports = data.reports || [];
    renderReports();
    notify(status === "done" ? "Report removed" : "Report updated");
  } catch (error) {
    notify(error.message);
  }
}

function contactLine(label, contact) {
  if (!contact || typeof contact !== "object") return "";
  const parts = [contact.email, contact.phone, contact.contact].filter(Boolean);
  return parts.length ? `${label} contact: ${parts.join(" / ")}` : "";
}

function renderLogs() {
  if (!els.logList || !canViewAuditLogs()) return;
  setInputIfNotFocused(els.logSearchInput, state.logSearch || "");
  setInputIfNotFocused(els.logDateInput, state.logDate || "");
  els.logList.replaceChildren();
  const visibleLogs = filteredSystemLogs();
  if (!state.logs.length) {
    els.logList.append(emptyBlock("No system logs yet"));
    return;
  }
  if (!visibleLogs.length) {
    els.logList.append(emptyBlock("No logs match those filters"));
    return;
  }
  visibleLogs.slice(0, 160).forEach((log) => {
    const details = log.details && typeof log.details === "object"
      ? Object.entries(log.details).slice(0, 4).map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : String(value)}`)
      : [];
    els.logList.append(adminCard(log.action || "event", log.actor || "system", [
      ...details,
      log.sourceIp ? `From ${log.sourceIp}` : "",
      formatDate(log.createdAt),
    ]));
  });
}

function renderHmd() {
  if (!els.hmdMetricGrid || !isDev()) return;
  const dev = state.dev || {};
  const config = dev.devConfig || {};
  const counts = dev.counts || {};
  const storage = dev.storage || {};
  els.hmdState.textContent = config.emergencyMode ? "Emergency mode active" : "Developer controls ready";
  els.hmdMetricGrid.replaceChildren(
    metricCard("Online", counts.online || 0, "Presence sessions"),
    metricCard("Users", counts.users || state.users.length || 0, "Accounts"),
    metricCard("Messages", counts.messages || state.messages.length || 0, "Stored messages"),
    metricCard("Requests", counts.accountRequests || state.accountRequests.length || 0, "Account intake"),
    metricCard("Logs", counts.logs || state.logs.length || 0, "System events"),
    metricCard("Storage", formatBytes(storage.totalUploadBytes || 0), "Uploaded files")
  );
  els.devEmergencyMode.checked = Boolean(config.emergencyMode);
  els.devMetricsEnabled.checked = config.metricsEnabled !== false;
  setInputIfNotFocused(els.devTheme, config.theme || "midnight");

  els.databaseList.replaceChildren(
    adminCard("Rooms", String(counts.rooms || state.rooms.length || 0), ["Room/channel records"]),
    adminCard("DMs", String(counts.dms || state.dms.length || 0), ["Direct message records"]),
    adminCard("DM groups", String(counts.dmGroups || state.dmGroups.length || 0), ["Group conversation records"]),
    adminCard("Logs", String(counts.logs || state.logs.length || 0), ["System log records"]),
    adminCard("Reports", String(counts.reports || state.reports.length || 0), ["Moderation queue"]),
    adminCard("Orders", String(counts.orders || 0), ["Store order records"])
  );
  els.storageList.replaceChildren(
    adminCard("Uploads", String(storage.uploadCount || state.files.length || 0), [formatBytes(storage.totalUploadBytes || 0)]),
    adminCard("Inline backups", String(storage.inlineBackedCount || 0), [formatBytes(storage.inlineBytes || 0), `Limit ${formatBytes(storage.inlineLimitBytes || 0)}`]),
    adminCard("Data files", String(storage.dataFileCount || 0), [storage.dataDir || "data"])
  );
  renderLocalhostTools(dev.local || {});
  renderSimpleList(els.botList, state.bots, "No bots", (bot) => adminCard(bot.name, bot.enabled ? "Enabled" : "Off", [bot.description || "", bot.commandPrefix || "/"].filter(Boolean)));
  renderSimpleList(els.pluginList, state.plugins, "No plugins", (plugin) => adminCard(plugin.name, plugin.enabled ? "Enabled" : "Off", [plugin.hook || "", plugin.notes || ""].filter(Boolean)));

  els.automodEnabled.checked = Boolean(state.automod.enabled);
  setInputIfNotFocused(els.automodWindow, state.automod.spamWindowSeconds || 8);
  setInputIfNotFocused(els.automodMax, state.automod.maxMessagesPerWindow || 6);
  setInputIfNotFocused(els.automodWords, (state.automod.mutedWords || []).join("\n"));
}

function renderAdminAutomod() {
  if (!els.adminAutomodForm) return;
  const admin = isOwner();
  els.adminAutomodForm.classList.toggle("hidden", !admin);
  if (!admin) return;
  els.adminAutomodEnabled.checked = Boolean(state.automod.enabled);
  setInputIfNotFocused(els.adminAutomodWindow, state.automod.spamWindowSeconds || 8);
  setInputIfNotFocused(els.adminAutomodMax, state.automod.maxMessagesPerWindow || 6);
  setInputIfNotFocused(els.adminAutomodWords, (state.automod.mutedWords || []).join("\n"));
}

function renderLocalhostTools(local) {
  if (!els.localhostToolList) return;
  els.localhostToolList.replaceChildren();
  const lanLinks = Array.isArray(local.lanLinks) ? local.lanLinks : [];
  const cards = [
    adminCard("Mode", local.localhostMode ? "Localhost" : "Cloud", [
      `Host ${local.host || "0.0.0.0"}`,
      `Port ${local.port || location.port || "80"}`,
      `Storage ${local.storageMode || "local"}`,
    ]),
    adminCard("Loopback", local.loopback || `${location.protocol}//127.0.0.1:${location.port || "3000"}`, [
      "Use this on the same PC running Inner.",
    ]),
    adminCard("Data folder", local.dataDir || "data", [
      local.uploadDir ? `Uploads ${local.uploadDir}` : "",
      local.cloudRequired ? "Cloud storage required" : "Local upload fallback allowed",
    ].filter(Boolean)),
  ];
  cards.forEach((card, index) => {
    const actions = document.createElement("div");
    actions.className = "account-actions";
    if (index === 1 && local.loopback) actions.append(accountButton("Copy", () => copyText(local.loopback)));
    card.append(actions);
    els.localhostToolList.append(card);
  });
  if (lanLinks.length) {
    lanLinks.forEach((link) => {
      const card = adminCard("LAN link", link, ["Use on phones or other devices on the same Wi-Fi."]);
      const actions = document.createElement("div");
      actions.className = "account-actions";
      actions.append(accountButton("Copy", () => copyText(link)));
      card.append(actions);
      els.localhostToolList.append(card);
    });
  } else {
    els.localhostToolList.append(adminCard("LAN link", "Not detected", ["Start localhost mode on Wi-Fi to expose a phone testing URL."]));
  }
}

function renderSimpleList(container, items, emptyText, factory) {
  container.replaceChildren();
  if (!items || !items.length) {
    container.append(emptyBlock(emptyText));
    return;
  }
  items.forEach((item) => container.append(factory(item)));
}

function renderAdminStore() {
  if (!isOwner()) return;
  if (els.adminStoreList) {
    els.adminStoreList.replaceChildren();
    const items = state.store.items || [];
    if (!items.length) {
      els.adminStoreList.append(emptyBlock("No paid items"));
    } else {
      items.forEach((item) => {
        const card = adminCard(item.name, formatMoney(item.priceCents, item.currency), [
          item.description || "No description",
          item.paymentLink ? `Payment link ${item.paymentLink}` : "No payment link",
          `Created ${formatDate(item.createdAt)}`,
        ]);
        const actions = document.createElement("div");
        actions.className = "account-actions";
        actions.append(accountButton("Delete", () => deleteStoreItem(item.id)));
        card.append(actions);
        els.adminStoreList.append(card);
      });
    }
  }
  if (els.adminOrderList) renderOrders(els.adminOrderList, state.store.orders || [], true);
}

function renderOrders(container, orders, adminMode) {
  container.replaceChildren();
  if (!orders.length) {
    container.append(emptyBlock("No orders yet"));
    return;
  }
  orders.forEach((order) => {
    const card = adminCard(`${order.itemName}`, order.status, [
      `${formatMoney(order.priceCents, order.currency)} by ${order.user}`,
      `Created ${formatDate(order.createdAt)}`,
      order.note ? `Note: ${order.note}` : "",
      order.sourceIp && adminMode ? `From ${order.sourceIp}` : "",
    ].filter(Boolean));
    if (adminMode) {
      const actions = document.createElement("div");
      actions.className = "account-actions";
      ["pending", "paid", "cancelled", "refunded"].forEach((status) => {
        actions.append(accountButton(status, () => updateOrder(order.id, status)));
      });
      card.append(actions);
    } else if (order.paymentLink && order.status === "pending") {
      const actions = document.createElement("div");
      actions.className = "account-actions";
      actions.append(accountButton("Pay link", () => window.open(order.paymentLink, "_blank", "noopener")));
      card.append(actions);
    }
    container.append(card);
  });
}

function renderAiRequests() {
  if (!els.aiResponseList || !isOwner()) return;
  if (els.aiState) {
    els.aiState.textContent = state.aiConfigured
      ? "AI connection is configured. Ask for small safe changes."
      : "AI is not configured. Add an API key below; provider options are optional.";
  }
  renderAiSecurityFlags();
  if (!state.aiSecurityFlagsLoaded && !state.aiSecurityFlagsLoading) loadAiSecurityFlags().catch(() => {});
  els.aiResponseList.replaceChildren();
  if (!state.aiRequests.length) {
    els.aiResponseList.append(emptyBlock("No AI requests yet"));
    return;
  }
  state.aiRequests.slice().reverse().forEach((request) => {
    const card = adminCard(request.prompt, request.configured ? "AI" : "Saved", [
      request.response,
      `By ${request.createdBy} at ${formatDate(request.createdAt)}`,
    ]);
    els.aiResponseList.append(card);
  });
}

async function loadAiSecurityFlags(force = false) {
  if (!isOwner() || state.aiSecurityFlagsLoading || (state.aiSecurityFlagsLoaded && !force)) return;
  state.aiSecurityFlagsLoading = true;
  if (els.refreshAiSecurityFlagsButton) els.refreshAiSecurityFlagsButton.disabled = true;
  try {
    const data = await api("/api/ai/security-flags");
    state.aiSecurityFlags = Array.isArray(data.flags) ? data.flags : [];
    state.aiSecurityFlagsLoaded = true;
  } catch (error) {
    notify(error.message);
  } finally {
    state.aiSecurityFlagsLoading = false;
    if (els.refreshAiSecurityFlagsButton) els.refreshAiSecurityFlagsButton.disabled = false;
    renderAiSecurityFlags();
  }
}

function renderAiSecurityFlags() {
  if (!els.aiSecurityPanel || !isOwner()) return;
  els.aiSecurityPanel.classList.remove("hidden");
  if (els.aiSecurityStatus) {
    els.aiSecurityStatus.textContent = state.aiConfigured
      ? "Automatic review is active for unusual IP and device changes. Only owner admins can view these alerts."
      : "Add an API key above to enable automatic login anomaly review.";
  }
  if (!els.aiSecurityFlagList) return;
  els.aiSecurityFlagList.replaceChildren();
  if (!state.aiSecurityFlags.length) {
    els.aiSecurityFlagList.append(emptyBlock(state.aiConfigured ? "No suspicious login patterns flagged yet" : "AI login review is waiting for an API key"));
    return;
  }
  state.aiSecurityFlags.forEach((flag) => {
    const signals = flag.signals || {};
    const card = adminCard(flag.username || "Account", String(flag.severity || "review").toUpperCase(), [
      flag.reason || "Login pattern needs owner review.",
      flag.loginAt ? `Login ${formatDate(flag.loginAt)}` : "",
      flag.ip ? `IP ${flag.ip}` : "",
      flag.device ? `Device ${flag.device}` : "",
      `Signals: ${signals.ipChanged ? "IP changed" : ""}${signals.ipChanged && signals.deviceChanged ? ", " : ""}${signals.deviceChanged ? "device changed" : ""}${signals.distinctIpsLast24Hours ? `, ${signals.distinctIpsLast24Hours} IPs in 24h` : ""}`.replace(/^Signals: ,\s*/, "Signals: "),
    ].filter(Boolean));
    els.aiSecurityFlagList.append(card);
  });
}

function updateControls() {
  const serverEnabled = Boolean(state.settings.serverEnabled) || isOwner();
  const room = state.rooms.find((entry) => entry.id === state.selectedRoomId) || { id: "main" };
  const messagesEnabled = serverEnabled && featureAvailable("messages") && (room.id === "main" || featureAvailable("rooms"));
  const dmsEnabled = serverEnabled && featureAvailable("dms") && Boolean(state.selectedDmUser);
  const secretEnabled = serverEnabled && secretMessagingEnabled();
  const filesEnabled = serverEnabled && featureAvailable("files");
  const screenEnabled = serverEnabled && featureAvailable("screen");
  const friendsEnabled = serverEnabled && featureAvailable("friends");
  const voiceEnabled = serverEnabled && featureAvailable("voice");
  const invitesEnabled = serverEnabled && featureAvailable("invites");
  const dmCallReady = dmsEnabled && Boolean(currentDmCallRoom());
  if (dmCallReady && state.loggedIn && !state.localStream && !state.remoteScreenStream) {
    joinScreenRoom(currentDmCallRoom());
  }
  const screenCaptureAvailable = Boolean(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
  els.roomSelect.disabled = !featureAvailable("rooms") && room.id !== "main";
  els.inviteCodeInput.disabled = !invitesEnabled;
  els.joinInviteButton.disabled = !invitesEnabled;
  els.messageInput.disabled = !messagesEnabled;
  els.messageAttachment.disabled = !messagesEnabled;
  els.messageSelfieButton.disabled = !messagesEnabled;
  if (els.messageStickerImport) els.messageStickerImport.disabled = !messagesEnabled || !filesEnabled;
  els.sendMessageButton.disabled = !messagesEnabled;
  els.dmPeerSelect.disabled = !dmsEnabled && !state.selectedDmUser;
  els.dmInput.disabled = !dmsEnabled;
  els.dmAttachment.disabled = !dmsEnabled;
  els.dmSelfieButton.disabled = !dmsEnabled;
  if (els.dmStickerImport) els.dmStickerImport.disabled = !dmsEnabled || !filesEnabled;
  if (els.dmSecret) els.dmSecret.disabled = !dmsEnabled || !secretEnabled;
  els.sendDmButton.disabled = !dmsEnabled;
  if (els.secretMessageInput) els.secretMessageInput.disabled = !secretEnabled;
  if (els.secretMessageAttachment) els.secretMessageAttachment.disabled = !secretEnabled;
  if (els.sendSecretMessageButton) els.sendSecretMessageButton.disabled = !secretEnabled;
  els.dmGroupName.disabled = !dmsEnabled;
  els.dmGroupMembers.classList.toggle("disabled", !dmsEnabled);
  els.dmGroupMembers.querySelectorAll("input").forEach((input) => {
    input.disabled = !dmsEnabled;
  });
  els.createDmGroupButton.disabled = !dmsEnabled || (!isOwner() && dmGroupCandidatePeople().length < 2);
  els.dmVoiceCallButton.disabled = !dmCallReady || Boolean(state.voiceStream);
  els.dmVideoCallButton.disabled = !dmCallReady || Boolean(state.voiceStream);
  els.dmShareScreenButton.disabled = !dmCallReady || Boolean(state.localStream) || !screenEnabled || !screenCaptureAvailable;
  els.dmStopScreenButton.disabled = !(state.localStream && state.screenRoomId === currentDmCallRoom());
  els.dmLeaveCallButton.disabled = !(state.voiceStream && state.voiceRoomId === currentDmCallRoom());
  els.fileInput.disabled = !filesEnabled;
  els.fileCategory.disabled = !filesEnabled;
  els.privateUpload.disabled = !filesEnabled;
  els.uploadButton.disabled = !filesEnabled || Boolean(filesUploadController) || !els.fileInput.files?.length;
  els.takePhotoButton.disabled = !filesEnabled || Boolean(filesUploadController);
  els.friendUserSelect.disabled = !friendsEnabled;
  els.sendFriendRequestButton.disabled = !friendsEnabled || !friendCandidatePeople().some((person) => !new Set((state.friends.friends || []).map((entry) => entry.username)).has(person.username));
  els.joinVoiceButton.disabled = !voiceEnabled || Boolean(state.voiceStream);
  els.joinVideoButton.disabled = !voiceEnabled || Boolean(state.voiceStream);
  els.cameraVoiceButton.disabled = !voiceEnabled || !Boolean(state.voiceStream) || !state.voiceVideoEnabled;
  els.startShareButton.disabled = !screenEnabled || Boolean(state.localStream) || !screenCaptureAvailable;
  document.querySelectorAll("[data-soundboard]").forEach((button) => {
    button.disabled = !voiceEnabled || !Boolean(state.voiceStream);
  });
}

function addMessage(message) {
  if (state.messages.some((entry) => entry.id === message.id)) return;
  message.roomId = message.roomId || "main";
  state.messages.push(message);
  state.messages = state.messages.slice(-500);
  renderShell();
  renderMessages();
}

function addSecretMessage(message) {
  if (!message || state.secretMessages.some((entry) => entry.id === message.id)) return;
  state.secretMessages.push(message);
  state.secretMessages = state.secretMessages.slice(-500);
  renderSecretMessages();
}

function addDm(dm) {
  if (!dm) return;
  if (!dm.secret && !state.dms.some((entry) => entry.id === dm.id)) {
    state.dms.push(dm);
    state.dms = state.dms.slice(-500);
  }
  if (dm.secret && !state.secretDms.some((entry) => entry.id === dm.id)) {
    state.secretDms.push(dm);
    state.secretDms = state.secretDms.slice(-500);
  }
  if (!dm.secret) {
    renderDms();
    renderAdminDms();
  }
  if (dm.secret) renderSecretMessages();
}

function addFile(file) {
  if (state.files.some((entry) => entry.id === file.id)) return;
  state.files.unshift(file);
  renderShell();
  renderFiles();
}

function queueOutgoingMessage(item) {
  const localId = `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const queued = {
    ...item,
    localId,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  if (queued.kind === "message") {
    state.messages.push({
      id: localId,
      localId,
      local: true,
      status: "pending",
      roomId: queued.roomId || "main",
      parentId: queued.parentId || "",
      text: queued.text,
      attachment: queued.attachment,
      mentions: mentionNames(queued.text),
      reactions: {},
      user: state.user.username,
      createdAt: queued.createdAt,
    });
    state.pendingSends.push(queued);
    renderShell();
    renderMessages();
    requestAnimationFrame(() => scrollToBottom(els.messageList));
  } else {
    state.dms.push({
      id: localId,
      localId,
      local: true,
      status: "pending",
      kind: queued.groupId ? "group" : "direct",
      from: state.user.username,
      to: queued.groupId ? currentDmCallLabel() : queued.to,
      groupId: queued.groupId || "",
      groupName: queued.groupId ? currentDmCallLabel() : "",
      participants: selectedDmParticipants(),
      text: queued.text,
      attachment: queued.attachment,
      createdAt: queued.createdAt,
    });
    state.pendingSends.push(queued);
    renderDms();
    requestAnimationFrame(() => scrollToBottom(els.dmList));
  }
  savePendingSends();
  sendPendingItem(queued).catch(() => {});
}

async function sendPendingItem(item) {
  if (item.sending) return;
  item.sending = true;
  try {
    const payload = item.kind === "message"
      ? { text: item.text, attachment: item.attachment, roomId: item.roomId || "main", parentId: item.parentId || "" }
      : { to: item.to || "", groupId: item.groupId || "", text: item.text, attachment: item.attachment, secret: Boolean(item.secret) };
    const data = await api(item.kind === "message" ? "/api/messages" : "/api/dms", {
      method: "POST",
      json: payload,
    });
    state.pendingSends = state.pendingSends.filter((entry) => entry.localId !== item.localId);
    if (item.kind === "message") {
      state.messages = state.messages.filter((entry) => entry.localId !== item.localId);
      addMessage(data.message);
    } else {
      state.dms = state.dms.filter((entry) => entry.localId !== item.localId);
      addDm(data.dm);
    }
    savePendingSends();
  } catch (error) {
    item.sending = false;
    markPendingFailed(item.localId, error.message || "Send failed");
  }
}

function markPendingFailed(localId, errorMessage) {
  const pending = state.pendingSends.find((entry) => entry.localId === localId);
  if (pending) {
    pending.status = "failed";
    pending.error = errorMessage;
  }
  [...state.messages, ...state.dms].forEach((entry) => {
    if (entry.localId === localId) {
      entry.status = "failed";
      entry.error = errorMessage;
    }
  });
  savePendingSends();
  renderMessages();
  renderDms();
}

function retryPending(localId) {
  const pending = state.pendingSends.find((entry) => entry.localId === localId);
  if (!pending) return;
  pending.status = "pending";
  [...state.messages, ...state.dms].forEach((entry) => {
    if (entry.localId === localId) entry.status = "pending";
  });
  savePendingSends();
  renderMessages();
  renderDms();
  sendPendingItem(pending).catch(() => {});
}

function flushPendingSends() {
  if (!state.pendingSends.length) return;
  state.pendingSends.forEach((entry) => {
    entry.status = "pending";
    sendPendingItem(entry).catch(() => {});
  });
}

function savePendingSends() {
  try {
    localStorage.setItem("innerPendingSends", JSON.stringify(state.pendingSends.slice(-50)));
  } catch (error) {
    // Pending recovery is best effort.
  }
}

function restorePendingSends() {
  try {
    state.pendingSends = JSON.parse(localStorage.getItem("innerPendingSends") || "[]").filter((entry) => entry && entry.localId);
  } catch (error) {
    state.pendingSends = [];
  }
  state.pendingSends.forEach((queued) => {
    if (queued.kind === "message" && !state.messages.some((entry) => entry.localId === queued.localId)) {
      state.messages.push({
        id: queued.localId,
        localId: queued.localId,
        local: true,
        status: queued.status || "failed",
        roomId: queued.roomId || "main",
        parentId: queued.parentId || "",
        text: queued.text,
        attachment: queued.attachment,
        reactions: {},
        user: state.user.username,
        createdAt: queued.createdAt || new Date().toISOString(),
      });
    } else if (queued.kind === "dm" && !state.dms.some((entry) => entry.localId === queued.localId)) {
      state.dms.push({
        id: queued.localId,
        localId: queued.localId,
        local: true,
        status: queued.status || "failed",
        kind: queued.groupId ? "group" : "direct",
        from: state.user.username,
        to: queued.groupId ? "Group" : queued.to,
        groupId: queued.groupId || "",
        groupName: queued.groupId ? "Group" : "",
        participants: [],
        text: queued.text,
        attachment: queued.attachment,
        createdAt: queued.createdAt || new Date().toISOString(),
      });
    }
  });
}

function mentionNames(text) {
  return Array.from(new Set(String(text || "").match(/@([a-zA-Z0-9._-]{3,32})/g) || [])).map((entry) => entry.slice(1));
}

async function deleteMessage(id) {
  if (!canUseModeratorCapability("content-moderation")) return notify("Owner admin has not granted content-moderation access");
  try {
    await api(`/api/messages/${encodeURIComponent(id)}`, { method: "DELETE" });
  } catch (error) {
    notify(error.message);
  }
}

async function editMessage(id, currentText) {
  const text = window.prompt("Edit message", currentText || "");
  if (!text || text.trim() === currentText) return;
  try {
    const data = await api(`/api/messages/${encodeURIComponent(id)}`, {
      method: "PATCH",
      json: { text },
    });
    const index = state.messages.findIndex((entry) => entry.id === id);
    if (index !== -1) state.messages[index] = data.message;
    renderMessages();
  } catch (error) {
    notify(error.message);
  }
}

async function editDm(id, currentText) {
  const text = window.prompt("Edit DM", currentText || "");
  if (!text || text.trim() === currentText) return;
  try {
    const data = await api(`/api/dms/${encodeURIComponent(id)}`, {
      method: "PATCH",
      json: { text },
    });
    const index = state.dms.findIndex((entry) => entry.id === id);
    if (index !== -1) state.dms[index] = data.dm;
    renderDms();
  } catch (error) {
    notify(error.message);
  }
}

async function reactMessage(id, emoji) {
  try {
    const data = await api(`/api/messages/${encodeURIComponent(id)}/reactions`, {
      method: "POST",
      json: { emoji },
    });
    const index = state.messages.findIndex((entry) => entry.id === id);
    if (index !== -1) state.messages[index] = data.message;
    renderMessages();
  } catch (error) {
    notify(error.message);
  }
}


async function setMessagePin(id, pinned) {
  try {
    const data = await api(`/api/messages/${encodeURIComponent(id)}/pin`, { method: "POST", json: { pinned } });
    const index = state.messages.findIndex((entry) => entry.id === id);
    if (index !== -1) state.messages[index] = data.message;
    renderMessages();
  } catch (error) {
    notify(error.message);
  }
}

async function setDmPin(id, pinned) {
  try {
    const data = await api(`/api/dms/${encodeURIComponent(id)}/pin`, { method: "POST", json: { pinned } });
    const index = state.dms.findIndex((entry) => entry.id === id);
    if (index !== -1) state.dms[index] = data.dm;
    const secretIndex = state.secretDms.findIndex((entry) => entry.id === id);
    if (secretIndex !== -1) state.secretDms[secretIndex] = data.dm;
    renderDms();
    renderSecretMessages();
  } catch (error) {
    notify(error.message);
  }
}

async function reportMessage(id) {
  const reason = window.prompt("Why are you reporting this message?") || "";
  if (!reason.trim()) return;
  try {
    await api("/api/reports", {
      method: "POST",
      json: { targetType: "message", targetId: id, reason },
    });
    notify("Report sent");
  } catch (error) {
    notify(error.message);
  }
}

async function deleteFile(id) {
  const file = state.files.find((entry) => entry.id === id);
  if (!isOwner() && !(file?.kind === "link" && file.user === state.user?.username)) return notify("Admin access required");
  if (file?.kind === "link" && !window.confirm("Remove this saved link?")) return;
  try {
    await api(`/api/files/${encodeURIComponent(id)}`, { method: "DELETE" });
    state.files = state.files.filter((file) => file.id !== id);
    if (state.accountDetailFiles && Array.isArray(state.accountDetailFiles.files)) {
      state.accountDetailFiles.files = state.accountDetailFiles.files.filter((file) => file.id !== id);
    }
    renderFiles();
    renderAccountDetails();
    renderShell();
  } catch (error) {
    notify(error.message);
  }
}

async function requestStoreItem(itemId) {
  try {
    const note = window.prompt("Optional note for admin") || "";
    const data = await api("/api/store/orders", {
      method: "POST",
      json: { itemId, note },
    });
    state.store = data.store || state.store;
    renderStore();
    notify("Request sent");
    if (data.order && data.order.paymentLink) window.open(data.order.paymentLink, "_blank", "noopener");
  } catch (error) {
    notify(error.message);
  }
}

async function deleteStoreItem(id) {
  if (!isOwner()) return notify("Admin access required");
  if (!window.confirm("Delete this paid item?")) return;
  try {
    const data = await api(`/api/store/items/${encodeURIComponent(id)}`, { method: "DELETE" });
    state.store = data.store || state.store;
    renderStore();
    renderAdminStore();
    notify("Item deleted");
  } catch (error) {
    notify(error.message);
  }
}

async function updateOrder(id, status) {
  if (!isOwner()) return notify("Admin access required");
  try {
    const data = await api("/api/store/orders/update", {
      method: "POST",
      json: { id, status },
    });
    state.store = data.store || state.store;
    renderStore();
    renderAdminStore();
    notify("Order updated");
  } catch (error) {
    notify(error.message);
  }
}

async function deleteDm(id) {
  if (!isOwner()) return notify("Admin access required");
  try {
    await api(`/api/dms/${encodeURIComponent(id)}`, { method: "DELETE" });
  } catch (error) {
    notify(error.message);
  }
}

async function deleteRoom(id) {
  if (!isOwner()) return notify("Admin access required");
  if (id === "main") return notify("Main room cannot be deleted");
  if (!window.confirm("Delete this room and its messages?")) return;
  try {
    const data = await api(`/api/rooms/${encodeURIComponent(id)}`, { method: "DELETE" });
    state.rooms = data.rooms || state.rooms.filter((room) => room.id !== id);
    state.messages = state.messages.filter((entry) => (entry.roomId || "main") !== id);
    if (state.selectedRoomId === id) state.selectedRoomId = "main";
    renderRooms();
    renderMessages();
    renderRoomManager();
    notify("Room deleted");
  } catch (error) {
    notify(error.message);
  }
}

async function wipeRoomMessages(id, name) {
  if (!isOwner()) return notify("Admin access required");
  const confirmText = window.prompt(`Type WIPE to clear all messages in ${name || "this room"}. The room itself stays.`);
  if (confirmText === null) return;
  try {
    const data = await api(`/api/rooms/${encodeURIComponent(id)}/wipe`, {
      method: "POST",
      json: { confirm: confirmText },
    });
    state.messages = data.messages || state.messages.filter((entry) => (entry.roomId || "main") !== id);
    renderMessages();
    renderRoomManager();
    notify("Room messages wiped");
  } catch (error) {
    notify(error.message);
  }
}

async function editRoom(room) {
  if (!isOwner()) return notify("Admin access required");
  const name = window.prompt("Room name", room.name || "Room");
  if (name === null) return;
  const icon = window.prompt("Room icon or short label", room.icon || "");
  if (icon === null) return;
  const category = window.prompt("Room category", room.category || "General");
  if (category === null) return;
  const theme = window.prompt("Room theme: system, bd-somani, midnight, ocean, forest, rose, slate", room.theme || "system");
  if (theme === null) return;
  const privateAnswer = window.confirm("Make this room private?");
  const inviteAnswer = window.confirm("Make this room invite-only?");
  const password = window.prompt("New room password. Leave blank to keep the current password/no password.", "");
  if (password === null) return;
  const allowedUsers = window.prompt("Allowed users, comma separated", Array.isArray(room.allowedUsers) ? room.allowedUsers.join(", ") : "");
  if (allowedUsers === null) return;
  const moderators = window.prompt("Room moderators, comma separated", Array.isArray(room.moderators) ? room.moderators.join(", ") : "");
  if (moderators === null) return;
  try {
    const data = await api("/api/rooms/update", {
      method: "POST",
      json: {
        id: room.id,
        name,
        icon,
        category,
        theme,
        private: privateAnswer,
        inviteOnly: inviteAnswer,
        password,
        allowedUsers: splitUserList(allowedUsers),
        moderators: splitUserList(moderators),
      },
    });
    state.rooms = data.rooms || state.rooms;
    renderRooms();
    renderMessages();
    renderRoomManager();
    notify("Room updated");
  } catch (error) {
    notify(error.message);
  }
}

async function quickFeatureUnlock(feature, roomId = "") {
  if (!isModerator()) return notify("Moderator access required");
  try {
    const data = await api("/api/features/lock", {
      method: "POST",
      json: { feature, minutes: 0, roomId },
    });
    state.settings = data.settings || state.settings;
    renderAll();
    notify("Feature unlocked");
  } catch (error) {
    notify(error.message);
  }
}

async function deleteBackup(fileName) {
  if (!isOwner()) return notify("Admin access required");
  if (!window.confirm("Delete this backup?")) return;
  try {
    const data = await api(`/api/backups/${encodeURIComponent(fileName)}`, { method: "DELETE" });
    state.backups = data.backups || [];
    renderBackups();
    notify("Backup deleted");
  } catch (error) {
    notify(error.message);
  }
}

async function restoreBackup(fileName) {
  if (!isOwner()) return notify("Admin access required");
  if (!window.confirm(`Restore ${fileName}? Inner will create a safety backup first, then replace accounts/messages/settings with this backup.`)) return;
  try {
    const data = await api("/api/backups/restore", {
      method: "POST",
      json: { fileName },
    });
    state.backups = data.backups || state.backups;
    notify("Backup restored. Reloading...");
    setTimeout(() => location.reload(), 900);
  } catch (error) {
    notify(error.message);
  }
}

async function updateAccountRequest(id, status) {
  if (!isOwner()) return notify("Admin access required");
  try {
    const data = await api("/api/account-requests/update", {
      method: "POST",
      json: { id, status },
    });
    state.accountRequests = data.accountRequests || state.accountRequests;
    renderAccountRequests();
    notify("Request updated");
  } catch (error) {
    notify(error.message);
  }
}

async function approveAccountRequest(id, username, requestedRole = "member") {
  if (!isOwner()) return notify("Admin access required");
  const password = window.prompt(`Set a password for ${username}. Leave blank to use the requested password.`);
  if (password === null) return;
  const role = "member";
  let parentEmails = (state.accountRequests.find(entry => entry.id === id) || {}).parentEmails || [];
  if (!parentEmails.length) {
    const entered = window.prompt("Add one to three parent emails, separated by commas. At least one is required.");
    if (entered === null) return;
    parentEmails = entered.split(",").map(email => email.trim()).filter(Boolean);
  }
  try {
    const data = await api("/api/account-requests/approve", {
      method: "POST",
      json: { id, password, role, parentEmails },
    });
    state.users = data.users || state.users;
    state.accountRequests = data.accountRequests || state.accountRequests;
    renderUsers();
    renderAccountRequests();
    renderDms();
    notify("Account created");
  } catch (error) {
    notify(error.message);
  }
}

function normalizeRoleInput(role) {
  const value = String(role || "member").trim().toLowerCase();
  return ["member", "moderator", "hmd", "dev"].includes(value) ? value : "member";
}

function accountButton(label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "ghost-light-button compact-button";
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function accountActionGroup(title, controls, open = false) {
  const group = document.createElement("details");
  group.className = "account-action-group";
  group.open = open;
  const summary = document.createElement("summary");
  summary.textContent = title;
  const actions = document.createElement("div");
  actions.className = "account-actions";
  actions.append(...controls);
  group.append(summary, actions);
  return group;
}

function gradeOptions() {
  const grades = [["", "No grade"]];
  for (let grade = 6; grade <= 12; grade += 1) {
    ["A", "B", "C"].forEach((section) => grades.push([`${grade}${section}`, `Grade ${grade}${section}`]));
  }
  grades.push(["college", "College"], ["staff", "Staff"], ["other", "Other"]);
  return grades.map(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    return option;
  });
}

function normalizeClientGrade(grade) {
  const value = String(grade || "").trim().toLowerCase().replace(/\s+/g, "");
  if (/^(6|7|8|9|10|11|12)[abc]$/.test(value)) return value.toUpperCase();
  return ["6", "7", "8", "9", "10", "11", "12", "college", "staff", "other"].includes(value) ? value : "";
}

function localDateTimeToIso(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toISOString() : "";
}

function nextRole(role) {
  if (role === "admin") return "admin";
  const roles = isDev() ? ["member", "moderator", "hmd", "dev"] : ["member", "moderator"];
  const index = roles.indexOf(role);
  return roles[(index + 1) % roles.length];
}

function nextRoleLabel(role) {
  return nextRole(role);
}

function adminCard(titleText, badgeText, lines) {
  const item = document.createElement("article");
  item.className = "account-card";
  const head = document.createElement("div");
  head.className = "account-head";
  const title = document.createElement("strong");
  title.textContent = titleText;
  const badge = document.createElement("span");
  badge.className = "tag";
  badge.textContent = badgeText;
  head.append(title, badge);
  const meta = document.createElement("div");
  meta.className = "account-meta";
  lines.filter(Boolean).forEach((line) => meta.append(line instanceof Node ? line : textNode(line)));
  item.append(head, meta);
  return item;
}

async function updateUser(username, changes) {
  if (!isOwner()) return notify("Admin access required");
  const existing = state.users.find((user) => user.username === username) || {};
  try {
    const data = await api("/api/users/update", {
      method: "POST",
      json: {
        username,
        role: changes.role || existing.role || "member",
        grade:
          changes.grade !== undefined
            ? normalizeClientGrade(changes.grade)
            : normalizeClientGrade(existing.grade || ""),
        allowPersistentLogin:
          typeof changes.allowPersistentLogin === "boolean"
            ? changes.allowPersistentLogin
            : Boolean(existing.allowPersistentLogin),
        tempAdminMinutes: Number(changes.tempAdminMinutes || 0),
        clearTempAdmin: Boolean(changes.clearTempAdmin),
      },
    });
    state.users = data.users || state.users;
    state.profiles = data.profiles || state.profiles;
    renderUsers();
    renderFriends();
    notify("Account updated");
  } catch (error) {
    notify(error.message);
  }
}

async function banUser(username, minutes) {
  if (!isOwner()) return notify("Admin access required");
  try {
    const data = await api("/api/users/ban", {
      method: "POST",
      json: {
        username,
        minutes,
        reason: minutes ? `Temporary ban for ${minutes} minutes` : "",
      },
    });
    state.users = data.users || state.users;
    renderUsers();
    notify(minutes ? "Account banned" : "Account unbanned");
  } catch (error) {
    notify(error.message);
  }
}

async function changeAccountPrivilege(username, access, button) {
  if (!access || !window.confirm(`Set ${username}’s access level to ${access === "owner" ? "owner admin" : access}?`)) return;
  button.disabled = true;
  try {
    const data = await api("/api/users/privilege", { method: "POST", json: { username, access } });
    state.users = data.users;
    renderUsers();
    notify("Access level updated");
  } catch (error) {
    notify(error.message);
  } finally {
    button.disabled = false;
  }
}

async function deleteUser(username, button) {
  if (!isPermanentAdmin() || !window.confirm(`Permanently delete account ${username}?`)) return false;
  if (button) button.disabled = true;
  try {
    const data = await api(`/api/users/${encodeURIComponent(username)}`, { method: "DELETE" });
    state.users = data.users || state.users;
    state.moderatorAccounts = state.moderatorAccounts.filter(account => account.username !== username);
    renderUsers();
    renderModeratorStrikeAccounts();
    notify("Account deleted");
    return true;
  } catch (error) {
    notify(error.message);
    return false;
  } finally {
    if (button) button.disabled = false;
  }
}

function filterUsersForAdmin(users) {
  const term = String(state.accountSearch || "").trim().toLowerCase();
  const gradeFilter = normalizeClientGrade(state.accountGradeFilter || "");
  const noGradeFilter = String(state.accountGradeFilter || "") === "none";
  const list = users || [];
  const matchesGrade = (user) => {
    if (!gradeFilter && !noGradeFilter) return true;
    const profile = state.profiles[user.username] || {};
    const grade = normalizeClientGrade(user.grade || profile.grade || "");
    return noGradeFilter ? !grade : grade === gradeFilter;
  };
  const matchesSearch = (user) => {
    if (!term) return true;
    return userMatchesAccountSearch(user, term);
  };
  const sortUsers = (items) => items.slice().sort((left, right) => {
    const leftProfile = state.profiles[left.username] || {};
    const rightProfile = state.profiles[right.username] || {};
    const leftName = String(left.displayName || leftProfile.displayName || left.username || "");
    const rightName = String(right.displayName || rightProfile.displayName || right.username || "");
    const nameOrder = leftName.localeCompare(rightName, undefined, { sensitivity: "base" });
    if (state.accountSort !== "class") return nameOrder;
    const leftGrade = normalizeClientGrade(left.grade || leftProfile.grade || "") || "zzzz";
    const rightGrade = normalizeClientGrade(right.grade || rightProfile.grade || "") || "zzzz";
    return leftGrade.localeCompare(rightGrade, undefined, { numeric: true, sensitivity: "base" }) || nameOrder;
  });
  if (state.accountShowAll) return sortUsers(list.filter((user) => matchesGrade(user) && matchesSearch(user)));
  if (!term && !gradeFilter && !noGradeFilter) {
    return sortUsers(list.filter((user) => {
      const role = String(user.role || "member").toLowerCase();
      const username = String(user.username || "").toLowerCase();
      return username !== "admin" && ["admin", "hmd", "dev"].includes(role);
    }));
  }
  return sortUsers(list.filter((user) => matchesGrade(user) && matchesSearch(user)));
}

function userMatchesAccountSearch(user, term) {
  const profile = state.profiles[user.username] || {};
  const contact = typeof user.contact === "object" && user.contact ? user.contact : {};
  return searchableText({
    username: user.username,
    displayName: user.displayName || profile.displayName,
    email: user.email || contact.email,
    phone: user.phone || contact.phone,
    role: user.role,
    grade: user.grade || profile.grade,
    lastLoginIp: user.lastLoginIp,
    lastLoginDevice: user.lastLoginDevice,
    sourceIp: user.sourceIp,
    sourceDevice: user.sourceDevice,
    createdBy: user.createdBy,
    banReason: user.banReason,
    approximateLocation: user.lastLoginApproximateLocation,
  }).includes(String(term || "").toLowerCase());
}

function effectivePersistentDefaultForNewAccount() {
  const persistent = state.settings.persistentLogin || {};
  return persistent.defaultEnabled !== false;
}

function effectivePersistentForUser(user) {
  return user.allowPersistentLogin || persistentReasonForUser(user) !== "not matched";
}

function persistentReasonForUser(user) {
  if (!user) return "not matched";
  if (user.allowPersistentLogin) return "per-account enabled";
  const settings = state.settings.persistentLogin || {};
  if (settings.defaultEnabled !== false) return "default enabled";
  const grade = normalizeClientGrade(user.grade || (state.profiles[user.username] || {}).grade || "");
  const role = String(user.role || "member").toLowerCase();
  const grades = new Set((settings.grades || []).map((entry) => normalizeClientGrade(entry)).filter(Boolean));
  const roles = new Set((settings.roles || []).map((entry) => String(entry || "").toLowerCase()).filter(Boolean));
  const roomRules = new Set((settings.rooms || []).map((entry) => String(entry || "").toLowerCase()).filter(Boolean));
  if (grade && grades.has(grade)) return `grade ${grade}`;
  if (role && roles.has(role)) return `role/class ${role}`;
  const inRoom = (state.rooms || []).some((room) => {
    const names = [room.id, room.name, room.category].map((entry) => String(entry || "").toLowerCase()).filter(Boolean);
    if (!names.some((name) => roomRules.has(name))) return false;
    return Array.isArray(room.allowedUsers) && room.allowedUsers.includes(user.username);
  });
  if (inRoom) return "room rule";
  return "not matched";
}

function filteredSystemLogs() {
  return filterLogEntries(state.logs || [], (log) => searchableText({
    action: log.action,
    actor: log.actor,
    sourceIp: log.sourceIp,
    sourceDevice: log.sourceDevice,
    details: log.details,
    createdAt: log.createdAt,
  }));
}

function filteredModerationLogs() {
  return filterLogEntries(state.moderationLogs || [], (log) => searchableText(log));
}

function filterLogEntries(entries, textFactory) {
  const term = String(state.logSearch || "").trim().toLowerCase();
  const day = String(state.logDate || "").trim();
  return entries.filter((entry) => {
    const createdDay = String(entry.createdAt || "").slice(0, 10);
    if (day && createdDay !== day) return false;
    if (term && !textFactory(entry).includes(term)) return false;
    return true;
  });
}

function searchableText(value) {
  try {
    return JSON.stringify(value || {}).toLowerCase();
  } catch (error) {
    return String(value || "").toLowerCase();
  }
}

function dmPeople() {
  const current = state.user ? state.user.username.toLowerCase() : "";
  const direct = (state.people || [])
    .filter((person) => canStartDirectDmWith(person, current))
    .map((person) => ({
      ...person,
      value: person.username,
      label: `${person.displayName || person.username} (${person.role})`,
    }))
    .sort((a, b) => a.username.localeCompare(b.username));
  const groups = (state.dmGroups || [])
    .filter((group) => Array.isArray(group.participants) && group.participants.includes(state.user.username))
    .map((group) => ({
      username: group.name,
      role: "group",
      value: `group:${group.id}`,
      label: `${group.name} (group, ${group.participantCount || group.participants.length})`,
    }))
    .sort((a, b) => a.username.localeCompare(b.username));
  return [...groups, ...direct];
}

function shareTargetPeople() {
  const current = state.user ? state.user.username.toLowerCase() : "";
  const accepted = acceptedFriendNames();
  const rooms = (state.rooms || [])
    .filter((room) => canAccessRoomForShare(room))
    .map((room) => ({
      username: room.name,
      role: "room",
      value: `room:${room.id}`,
      label: `# ${room.icon ? `${room.icon} ` : ""}${room.name} (room)`,
    }))
    .sort((a, b) => a.username.localeCompare(b.username));
  const direct = (state.people || [])
    .filter((person) => person && person.username && person.username.toLowerCase() !== current && !person.banned && accepted.has(person.username.toLowerCase()))
    .map((person) => ({
      ...person,
      value: person.username,
      label: `${person.displayName || person.username} (${person.role})`,
    }))
    .sort((a, b) => a.username.localeCompare(b.username));
  const groups = (state.dmGroups || [])
    .filter((group) => Array.isArray(group.participants) && group.participants.includes(state.user.username))
    .map((group) => ({
      username: group.name,
      role: "group",
      value: `group:${group.id}`,
      label: `${group.name} (friend group, ${group.participantCount || group.participants.length})`,
    }))
    .sort((a, b) => a.username.localeCompare(b.username));
  return [...rooms, ...groups, ...direct];
}

function canAccessRoomForShare(room) {
  if (!room || !state.user) return false;
  if (isModerator()) return true;
  if (!room.private && !room.inviteOnly && !room.requiresPassword) return true;
  return Array.isArray(room.allowedUsers) && room.allowedUsers.includes(state.user.username);
}

function renderShareTargets() {
  const people = shareTargetPeople();
  fillShareTargetSelect(els.shareLinkTarget, people);
  fillShareTargetSelect(els.innerDocShareTarget, people);
  fillShareTargetSelect(els.publicBrowserShareTarget, people);
  if (els.shareLinkButton) els.shareLinkButton.disabled = !people.length;
  if (els.shareInnerDocButton) els.shareInnerDocButton.disabled = !people.length;
  if (els.publicBrowserSendButton) els.publicBrowserSendButton.disabled = !people.length;
}

function fillShareTargetSelect(select, people) {
  if (!select) return;
  const previous = select.value;
  select.replaceChildren(
    optionElement("", people.length ? "Choose room/friend/group" : "Join rooms or accept friends first"),
    ...people.map((person) => optionElement(person.value, person.label))
  );
  select.value = people.some((person) => person.value === previous) ? previous : "";
}

function shareTypeLabel(type) {
  const labels = {
    doc: "Doc",
    slides: "Slides",
    sheet: "Sheet",
    app: "App",
    link: "Link",
  };
  return labels[type] || "Link";
}

function dmGroupCandidatePeople() {
  const current = state.user ? state.user.username.toLowerCase() : "";
  return (state.people || [])
    .filter((person) => canStartDirectDmWith(person, current))
    .sort((a, b) => String(a.username).localeCompare(String(b.username)));
}

function canStartDirectDmWith(person, currentUsername) {
  if (!person || !person.username || person.username.toLowerCase() === currentUsername || person.banned) return false;
  if (isOwner()) return true;
  return acceptedFriendNames().has(person.username.toLowerCase());
}

function acceptedFriendNames() {
  return new Set((state.friends.friends || []).map((friend) => String(friend.username || "").toLowerCase()).filter(Boolean));
}

function selectedDmGroup() {
  if (!state.selectedDmUser || !state.selectedDmUser.startsWith("group:")) return null;
  const id = state.selectedDmUser.slice(6);
  return (state.dmGroups || []).find((group) => group.id === id) || null;
}

function dmBetween(dm, first, target) {
  if (String(target || "").startsWith("group:")) {
    const groupId = String(target).slice(6);
    return dm.groupId === groupId && Array.isArray(dm.participants) && dm.participants.includes(first);
  }
  const pair = new Set([String(first || ""), String(target || "")]);
  return pair.has(dm.from) && pair.has(dm.to) && !dm.groupId;
}

function dmTitle(dm) {
  if (dm.groupId) return `${dm.from} in ${dm.groupName || dm.to || "Group DM"}`;
  return `${dm.from} to ${dm.to}`;
}

function currentDmCallRoom() {
  if (!state.user || !state.selectedDmUser) return "";
  if (state.selectedDmUser.startsWith("group:")) return state.selectedDmUser;
  const users = [state.user.username, state.selectedDmUser].sort((a, b) => a.localeCompare(b));
  return `dm:${users[0]}:${users[1]}`;
}

function currentDmCallLabel() {
  if (!state.selectedDmUser) return "DM";
  const selected = dmPeople().find((person) => person.value === state.selectedDmUser);
  return selected ? selected.label.replace(/\s*\([^)]*\)$/, "") : callRoomLabel(currentDmCallRoom());
}

function callRoomLabel(roomId) {
  const room = String(roomId || "");
  if (room.startsWith("group:")) {
    const group = state.dmGroups.find((entry) => `group:${entry.id}` === room);
    return group ? group.name : "Group call";
  }
  if (room.startsWith("dm:")) {
    return room.split(":").slice(1).filter((name) => name !== (state.user && state.user.username)).join(" + ") || "DM call";
  }
  return room === "lobby" ? "Lobby Voice" : "Voice";
}

function selectedDmParticipants() {
  if (!state.user || !state.selectedDmUser) return [];
  if (state.selectedDmUser.startsWith("group:")) {
    const groupId = state.selectedDmUser.slice(6);
    const group = state.dmGroups.find((entry) => entry.id === groupId);
    return group && Array.isArray(group.participants) ? group.participants : [];
  }
  return [state.user.username, state.selectedDmUser];
}

function screenPeersForRoom(roomId) {
  if (!isDmCallRoom(roomId)) return Array.from(state.peers.values());
  const participants = new Set(callRoomParticipants(roomId));
  return Array.from(state.peers.values()).filter((peer) => participants.has(peer.username));
}

function canPeerReceiveScreen(peer) {
  if (!state.screenRoomId || !isDmCallRoom(state.screenRoomId)) return true;
  return callRoomParticipants(state.screenRoomId).includes(peer.username);
}

function callRoomParticipants(roomId) {
  const room = String(roomId || "");
  if (room.startsWith("group:")) {
    const group = state.dmGroups.find((entry) => `group:${entry.id}` === room);
    return group && Array.isArray(group.participants) ? group.participants : [];
  }
  if (room.startsWith("dm:")) return room.split(":").slice(1).filter(Boolean);
  return [];
}

function isDmCallRoom(roomId) {
  const room = String(roomId || "");
  return room.startsWith("dm:") || room.startsWith("group:");
}

function selectDmFromCallRoom(roomId) {
  const room = String(roomId || "");
  if (room.startsWith("group:")) {
    state.selectedDmUser = room;
  } else if (room.startsWith("dm:") && state.user) {
    state.selectedDmUser = room.split(":").slice(1).find((name) => name !== state.user.username) || state.selectedDmUser;
  }
  saveUiState();
  renderDms();
}

function featureLock(feature) {
  const lock = (state.settings.featureLocks || {})[feature];
  if (!lock) return null;
  const grade = normalizeClientGrade(state.user && state.user.grade || "");
  const hasGlobalExemption = Array.isArray(lock.exemptions) && lock.exemptions.some((exemption) =>
    exemption && !exemption.roomId && window.ConnectifiGrades.gradeSelectionMatches(exemption.grade, grade) && Date.parse(exemption.until || "") > Date.now()
  );
  if (hasGlobalExemption) return null;
  const activeSchedule = normalizeFeatureSchedules(lock.schedules || []).find((schedule) => {
    if (schedule.roomId) return false;
    return featureScheduleActive(schedule);
  });
  if (activeSchedule) return activeSchedule;
  if (lock.roomId) return null;
  const from = Date.parse(lock.disabledFrom || "");
  if (Number.isFinite(from) && from > Date.now()) return null;
  const until = Date.parse(lock.disabledUntil);
  if (!Number.isFinite(until) || until <= Date.now()) return null;
  return lock;
}

function featureScheduleActive(schedule, now = new Date()) {
  if (!schedule || !Array.isArray(schedule.days) || !schedule.days.length) return false;
  const day = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][now.getDay()];
  if (!schedule.days.includes(day)) return false;
  const minutes = now.getHours() * 60 + now.getMinutes();
  const start = scheduleTimeToMinutes(schedule.startTime);
  const end = scheduleTimeToMinutes(schedule.endTime);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start === end) return false;
  return start < end ? minutes >= start && minutes < end : minutes >= start || minutes < end;
}

function scheduleTimeToMinutes(time) {
  const [hourText, minuteText] = String(time || "").split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return NaN;
  return hour * 60 + minute;
}

function featureAvailable(feature) {
  if (releasePending(feature)) return false;
  if (isOwner()) return true;
  const checkin = state.settings.ownerCheckin || {};
  if (checkin.restrictionActive && Array.isArray(checkin.restrictedFeatures) && checkin.restrictedFeatures.includes(feature)) return false;
  const hidden = hiddenRule(feature);
  if (hidden.hidden && !hidden.allowedUsers.includes((state.user && state.user.username || "").toLowerCase())) return false;
  if (featureLock(feature)) return false;
  const paywall = paywallRule(feature);
  if (paywall.enabled && paywall.itemId && !hasPaidOrder(paywall.itemId)) return false;
  return true;
}

function secretMessagingEnabled() {
  if (!state.user) return false;
  if (isOwner()) return true;
  if (!featureAvailable("secret")) return false;
  if (state.settings.secretMessaging && state.settings.secretMessaging.enabled) return true;
  const allowed = (state.settings.secretMessaging && state.settings.secretMessaging.allowedUsers) || [];
  return allowed.includes(String(state.user.username || "").toLowerCase());
}

function lockMessage(feature) {
  if (releasePending(feature)) return `${featureLabel(feature)} is not available yet`;
  const checkin = state.settings.ownerCheckin || {};
  if (!isOwner() && checkin.restrictionActive && Array.isArray(checkin.restrictedFeatures) && checkin.restrictedFeatures.includes(feature)) {
    return `${featureLabel(feature)} is temporarily restricted by the owner operational check-in`;
  }
  const hidden = hiddenRule(feature);
  if (!isOwner() && hidden.hidden && !hidden.allowedUsers.includes((state.user && state.user.username || "").toLowerCase())) {
    return `${featureLabel(feature)} is hidden for your account`;
  }
  const lock = featureLock(feature);
  if (lock) return `${featureLabel(feature)} disabled until ${formatDate(lock.disabledUntil)}`;
  const paywall = paywallRule(feature);
  if (paywall.enabled && paywall.itemId && !hasPaidOrder(paywall.itemId)) {
    return paywall.message || `${featureLabel(feature)} needs a paid pass from Store`;
  }
  return "";
}

function featureLabel(feature) {
  const labels = {
    all: "All / whole app",
    admin: "Admin",
    hmd: "HMD",
    browser: "Browser",
    dms: "DMs",
    secret: "Secret",
    files: "Files",
    messages: "Messages",
    rooms: "Side rooms",
    screen: "Screen",
    vpn: "VPN",
    friends: "Friends",
    profiles: "Profiles",
    voice: "Voice",
    invites: "Invites",
    moderation: "Moderation",
    bots: "Bots",
    plugins: "Plugins",
    store: "Store",
    chess: "Games",
    docs: "Legacy documents",
    forums: "Forums",
    notes: "Notes",
    feedback: "Teacher feedback",
    domain: "Domain",
  };
  return labels[feature] || feature;
}

function viewFeature(viewName) {
  const map = {
    messages: "messages",
    dms: "dms",
    secret: "secret",
    friends: "friends",
    profile: "profiles",
    store: "store",
    files: "files",
    forums: "forums",
    notes: "notes",
    feedback: "feedback",
    browser: "browser",
    docs: "docs",
    chess: "chess",
    voice: "voice",
    screen: "screen",
    domain: "domain",
    admin: "admin",
    hmd: "hmd",
  };
  return map[viewName] || "";
}

function hiddenRule(feature) {
  const rule = (state.settings.featureVisibility || {})[feature] || {};
  return {
    hidden: Boolean(rule.hidden),
    allowedUsers: Array.isArray(rule.allowedUsers) ? rule.allowedUsers.map((name) => String(name).toLowerCase()) : [],
  };
}

function paywallRule(feature) {
  const wholeApp = (state.settings.paywalls || {}).all || {};
  const rule = feature !== "store" && wholeApp.enabled ? wholeApp : (state.settings.paywalls || {})[feature] || {};
  return {
    enabled: Boolean(rule.enabled),
    itemId: String(rule.itemId || ""),
    message: String(rule.message || ""),
  };
}

function hasPaidOrder(itemId) {
  return (state.store.orders || []).some((order) => order.itemId === itemId && order.user === state.user.username && order.status === "paid");
}

function splitUserList(value) {
  return String(value || "")
    .split(/[,\n]/)
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
}

function browserNetworkInfo() {
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection || {};
  return {
    effectiveType: String(connection.effectiveType || "").slice(0, 30),
    type: String(connection.type || "").slice(0, 30),
    downlink: Number(connection.downlink || 0),
    rtt: Number(connection.rtt || 0),
    saveData: Boolean(connection.saveData),
    platform: String(navigator.platform || "").slice(0, 80),
    language: String(navigator.language || "").slice(0, 40),
    screen: `${window.screen.width}x${window.screen.height}`,
  };
}

function syncHiddenNav() {
  document.querySelectorAll(".nav-button[data-view]").forEach((button) => {
    if (button.dataset.view === 'ptm') { setNavVisibility(button, button.dataset.ptmActive === 'true'); return; }
    if (button === els.featureReleasesNavButton) return;
    if (button.dataset.view === "profile") {
      button.hidden = false;
      button.classList.remove("hidden");
      button.style.display = "";
      button.setAttribute("aria-hidden", "false");
      button.tabIndex = 0;
      return;
    }
    if (button.dataset.view === "secret") {
      setNavVisibility(button, secretMessagingEnabled());
      return;
    }
    const feature = viewFeature(button.dataset.view);
    const rule = feature ? hiddenRule(feature) : { hidden: false, allowedUsers: [] };
    const blocked = releasePending(feature) || (feature && !isOwner() && rule.hidden && !rule.allowedUsers.includes((state.user && state.user.username || "").toLowerCase()));
    button.classList.toggle("hidden", Boolean(blocked));
  });
}

function syncPrivilegedNav() {
  setNavVisibility(els.featureReleasesNavButton, isPermanentAdmin());
  setNavVisibility(els.domainNavButton, isOwner());
  setNavVisibility(els.moderatorNavButton, isModerator() && !hasBuiltInControlAccess());
  setNavVisibility(els.adminNavButton, hasAdminPanelAccess());
  setNavVisibility(els.hmdNavButton, isDev());
}

function setNavVisibility(button, visible) {
  if (!button) return;
  button.hidden = !visible;
  button.classList.toggle("hidden", !visible);
  button.style.display = visible ? "" : "none";
  button.setAttribute("aria-hidden", visible ? "false" : "true");
  button.tabIndex = visible ? 0 : -1;
}

function renderMessageBubble({ mine, title, text, createdAt, sourceIp, attachment, onDelete }) {
  const item = document.createElement("article");
  item.className = `message ${mine ? "mine" : ""}`;

  const meta = document.createElement("div");
  meta.className = "message-meta";
  meta.append(textNode(title), textNode(formatDate(createdAt)));
  if (isOwner() && sourceIp) meta.append(textNode(`From ${sourceIp}`));

  const body = document.createElement("div");
  body.className = "message-text";
  appendTextWithLinks(body, text);
  item.append(meta, body);
  appendMessageAttachment(item, attachment);

  if (onDelete) {
    const actions = item.querySelector(":scope > .message-actions") || document.createElement("div");
    if (!actions.parentElement) {
      actions.className = "message-actions";
      item.append(actions);
    }
    const deleteButton = document.createElement("button");
    deleteButton.className = "ghost-light-button compact-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", onDelete);
    actions.append(deleteButton);
    item.append(actions);
  }

  return item;
}

function appendTextWithLinks(container, value) {
  const text = String(value || "");
  const urlPattern = /(https?:\/\/[^\s<>"']+)/gi;
  let lastIndex = 0;
  let match;
  while ((match = urlPattern.exec(text))) {
    if (match.index > lastIndex) container.append(document.createTextNode(text.slice(lastIndex, match.index)));
    const rawUrl = match[0].replace(/[),.;!?]+$/g, "");
    const trailing = match[0].slice(rawUrl.length);
    const link = document.createElement("a");
    link.href = rawUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = rawUrl;
    container.append(link);
    if (trailing) container.append(document.createTextNode(trailing));
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) container.append(document.createTextNode(text.slice(lastIndex)));
}

function showIncomingMessageAlert(message) {
  const room = state.rooms.find((entry) => entry.id === (message.roomId || "main")) || { name: "Main" };
  const title = `${message.user} in ${room.name}`;
  const body = previewText(message.text);
  notify(`${title}: ${body}`);
  showSystemAlert(title, body, `message-${message.id}`, () => {
    state.selectedRoomId = message.roomId || "main";
    renderRooms();
    showView("messages");
    renderMessages();
  });
}

function showIncomingDmAlert(dm) {
  const title = dm.groupId ? `${dm.from} in ${dm.groupName || "Group DM"}` : `DM from ${dm.from}`;
  const body = previewText(dm.text);
  notify(`${title}: ${body}`);
  showSystemAlert(title, body, `dm-${dm.id}`, () => {
    state.selectedDmUser = dm.groupId ? `group:${dm.groupId}` : dm.from === state.user.username ? dm.to : dm.from;
    showView("dms");
    renderDms();
  });
}

function showLiveAlert(body, options = {}) {
  notify(body);
  showSystemAlert(options.title || "Inner live call", body, `call-${Date.now()}`, () => {
    if (state.incomingCall) {
      selectDmFromCallRoom(state.incomingCall.roomId);
      showView("dms");
      renderDmCall();
    }
  });
}

function unlockRingtone() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    state.ringtoneContext = state.ringtoneContext || new AudioContextClass();
    if (state.ringtoneContext.state === "suspended") state.ringtoneContext.resume().catch(() => {});
  } catch (error) {
    // AudioContext can be blocked until the browser allows sound.
  }
}

function playRingtone() {
  unlockRingtone();
  stopRingtone();
  const context = state.ringtoneContext;
  if (!context) return;
  let count = 0;
  state.ringtoneTimer = setInterval(() => {
    try {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = count % 2 ? 740 : 520;
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.18, context.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.32);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.34);
      count += 1;
      if (count > 10) stopRingtone();
    } catch (error) {
      stopRingtone();
    }
  }, 650);
}

function stopRingtone() {
  if (state.ringtoneTimer) clearInterval(state.ringtoneTimer);
  state.ringtoneTimer = null;
}

function playSoundboard(sound, options = {}) {
  unlockRingtone();
  const context = state.ringtoneContext;
  if (!context) return;
  const roomId = state.voiceRoomId || currentDmCallRoom() || "lobby";
  const patterns = {
    chime: [523, 659, 784],
    ping: [880],
    pop: [220, 180],
    ring: [440, 554, 440, 554],
  };
  const tones = patterns[sound] || patterns.chime;
  tones.forEach((frequency, index) => {
    try {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = sound === "pop" ? "square" : "sine";
      oscillator.frequency.value = frequency;
      const start = context.currentTime + index * 0.12;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.16, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.16);
    } catch (error) {
      // Soundboard is optional on browsers that block audio.
    }
  });
  if (options.broadcast) {
    sendWs({ type: "soundboard:play", roomId, sound });
  }
}

function showSystemAlert(title, body, tag, onClick) {
  if (!state.notificationsEnabled) return;
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  if (document.visibilityState === "visible" && document.hasFocus()) return;

  try {
    const alert = new Notification(title, {
      body,
      icon: "/icon.svg",
      tag,
    });
    alert.onclick = () => {
      window.focus();
      if (typeof onClick === "function") onClick();
      alert.close();
    };
  } catch (error) {
    // Some browsers only allow notifications on localhost or HTTPS.
  }
}

function updateNotificationButton() {
  if (!els.notificationsButton) return;
  if (!("Notification" in window)) {
    els.notificationsButton.textContent = "Alerts unavailable";
    els.notificationsButton.disabled = true;
    return;
  }
  if (Notification.permission === "denied") {
    els.notificationsButton.textContent = "Alerts blocked";
    els.notificationsButton.disabled = false;
    return;
  }
  if (state.notificationsEnabled && Notification.permission === "granted") {
    els.notificationsButton.textContent = "Alerts on";
  } else {
    els.notificationsButton.textContent = "Enable alerts";
  }
  els.notificationsButton.disabled = false;
}

function previewText(value) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  return text.length > 90 ? `${text.slice(0, 87)}...` : text;
}

function viewFromPath() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  if (["/docs", "/google-docs", "/slides", "/sheets", "/google-workspace"].includes(path)) return "files";
  return Object.entries(viewRoutes).find(([, route]) => route === path)?.[0] || "";
}

function restoreUiState() {
  try {
    state.activeView = viewFromPath() || localStorage.getItem("innerActiveView") || "dashboard";
    state.selectedRoomId = localStorage.getItem("innerSelectedRoom") || "main";
    state.selectedDmUser = localStorage.getItem("innerSelectedDm") || "";
    state.accountShowAll = localStorage.getItem("innerAccountShowAllV194") === "1";
    state.accountListCollapsed = localStorage.getItem("innerAccountListCollapsedV194") === "1";
    state.accountSort = localStorage.getItem("innerAccountSort") === "class" ? "class" : "alphabetical";
  } catch (error) {
    state.activeView = viewFromPath() || "dashboard";
  }
}

async function sendFriendRequest(event) {
  event.preventDefault();
  await sendFriendRequestTo(els.friendUserSelect.value);
}

async function sendFriendRequestTo(to) {
  if (!to) return;
  try {
    const data = await api("/api/friends/request", { method: "POST", json: { to, search: String(els.friendSearchInput?.value || "").trim().replace(/^@/, "") } });
    state.friends = data.friends;
    renderFriends();
    void loadFriendCandidates({ silent: true });
    notify("Friend request sent");
  } catch (error) {
    notify(error.message);
  }
}

async function respondFriendRequest(id, action) {
  try {
    const data = await api("/api/friends/respond", { method: "POST", json: { id, action } });
    state.friends = data.friends;
    renderFriends();
  } catch (error) {
    notify(error.message);
  }
}

async function removeFriend(username) {
  try {
    const data = await api("/api/friends/remove", { method: "POST", json: { username } });
    state.friends = data.friends;
    renderFriends();
  } catch (error) {
    notify(error.message);
  }
}

async function saveProfile(event) {
  event.preventDefault();
  await appearanceSaveQueue;
  try {
    const data = await api("/api/profile", {
      method: "POST",
      json: {
        parentEmails: globalThis.ConnectifiStudentContacts?.read(document.getElementById("profileForm")) || [],
        displayName: els.profileDisplayName.value,
        avatarUrl: els.profileAvatarUrl.value,
        bannerUrl: els.profileBannerUrl.value,
        badges: els.profileBadges.value.split(",").map((entry) => entry.trim()).filter(Boolean),
        status: els.profileStatus.value,
        customStatus: els.profileCustomStatus.value,
        grade: els.profileGrade ? els.profileGrade.value : "",
        email: els.profileEmail ? els.profileEmail.value : "",
        phone: els.profilePhone ? els.profilePhone.value : "",
        theme: els.profileTheme.value,
        visualStyle: els.profileVisualStyle ? els.profileVisualStyle.value : "forest",
        themeImageUrl: els.profileThemeImageUrl ? els.profileThemeImageUrl.value : "",
        customTheme: currentProfileThemeEditor(),
        bio: els.profileBio.value,
        invisible: els.profileInvisible.checked,
      },
    });
    state.profiles = data.profiles || state.profiles;
    state.user = { ...state.user, ...(data.user || {}), email: els.profileEmail ? els.profileEmail.value.trim() : state.user.email, phone: els.profilePhone ? els.profilePhone.value.trim() : state.user.phone };
    state.appearanceDraft = null;
    state.rooms = data.rooms || state.rooms;
    if (data.classRoomId) state.selectedRoomId = data.classRoomId;
    await refreshStateFromServer();
    window.refreshQuestionnaires?.(true);
    renderProfile();
    renderDashboard();
    applyProfileTheme();
    notify("Profile saved");
    sendWs({
      type: "presence:update",
      status: els.profileStatus.value,
      invisible: els.profileInvisible.checked,
      customStatus: els.profileCustomStatus.value,
    });
  } catch (error) {
    notify(error.message);
  }
}

function saveUiState() {
  try {
    localStorage.setItem("innerActiveView", state.activeView || "dashboard");
    localStorage.setItem("innerSelectedRoom", state.selectedRoomId || "main");
    if (state.selectedDmUser) {
      localStorage.setItem("innerSelectedDm", state.selectedDmUser);
    } else {
      localStorage.removeItem("innerSelectedDm");
    }
  } catch (error) {
    // Local storage can be disabled; navigation still works for this session.
  }
}

function updateRoute(viewName) {
  const nextPath = viewRoutes[viewName] || "/";
  if (window.location.pathname === nextPath) return;
  window.history.pushState({ view: viewName }, "", nextPath);
}

function getStoredFlag(key) {
  try {
    return localStorage.getItem(key) === "on";
  } catch (error) {
    return false;
  }
}

function setStoredFlag(key, value) {
  try {
    if (value) {
      localStorage.setItem(key, "on");
    } else {
      localStorage.removeItem(key);
    }
  } catch (error) {
    // Local storage can be disabled; alerts still work for this session.
  }
}

function downloadUrl(url, filename) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "";
  link.rel = "noopener";
  document.body.append(link);
  link.click();
  link.remove();
}

function downloadableUrl(url) {
  try {
    const parsed = new URL(url, window.location.origin);
    parsed.searchParams.set("download", "1");
    if (parsed.origin === window.location.origin) return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    return parsed.toString();
  } catch (error) {
    return `${url}${String(url).includes("?") ? "&" : "?"}download=1`;
  }
}

function downloadText(filename, text, mime = "application/json") {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  downloadUrl(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    notify("Copied");
  } catch (error) {
    window.prompt("Copy this", text);
  }
}

function exportLogs(kind) {
  if (!canViewAuditLogs()) return notify("Selected moderator access required");
  const exportedAt = new Date().toISOString();
  const filters = {
    search: state.logSearch || "",
    date: state.logDate || "",
  };
  const records = kind === "moderation" ? filteredModerationLogs() : filteredSystemLogs();
  const payload = {
    type: kind === "moderation" ? "moderation logs" : "system logs",
    exportedAt,
    exportedBy: state.user.username,
    filters,
    count: records.length,
    records,
  };
  const day = filters.date || exportedAt.slice(0, 10);
  downloadText(`inner-${kind}-logs-${day}.json`, JSON.stringify(payload, null, 2));
  notify(`${records.length} ${kind} log entries exported`);
}

function formatMoney(priceCents, currency) {
  try {
    return new Intl.NumberFormat([], {
      style: "currency",
      currency: currency || "USD",
    }).format(Number(priceCents || 0) / 100);
  } catch (error) {
    return `${currency || "USD"} ${(Number(priceCents || 0) / 100).toFixed(2)}`;
  }
}

async function api(path, options = {}) {
  const method = String(options.method || "GET").toUpperCase();
  const init = {
    method,
    credentials: "same-origin",
    signal: options.signal,
    headers: options.headers || {},
  };
  if (!["GET", "HEAD", "OPTIONS"].includes(method) && state.csrfToken) {
    init.headers = { ...init.headers, "X-CSRF-Token": state.csrfToken };
  }

  if (options.json !== undefined) {
    init.headers = { ...init.headers, "Content-Type": "application/json" };
    init.body = JSON.stringify(options.json);
  }

  let response;
  try {
    response = await fetch(path, init);
  } catch (error) {
    if (error.name === "AbortError") throw error;
    const startupError = new Error(
      "Inner server is still starting or is stopped. Keep this window open for a moment, then try again."
    );
    startupError.network = true;
    throw startupError;
  }
  const data = await response.json().catch(() => ({}));
  if (data && data.csrfToken) state.csrfToken = data.csrfToken;
  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

function isOwner() {
  return state.user?.owner === true;
}

function hasAdminPanelAccess() {
  return isOwner();
}

function isPermanentAdmin() {
  return state.user?.role === "admin" && !state.user.tempAdminUntil;
}

function hasBuiltInControlAccess() {
  const username = String(state.user && state.user.username || "").toLowerCase();
  return isOwner() || ["hmd", "dev"].includes(username);
}

function isDev() {
  return hasBuiltInControlAccess() && state.user && ["admin", "hmd", "dev"].includes(state.user.role);
}

function isModerator() {
  return state.user && ["moderator", "admin", "hmd", "dev"].includes(state.user.role);
}

function canViewAuditLogs() {
  if (hasBuiltInControlAccess()) return true;
  if (canUseModeratorCapability("audit-logs")) return true;
  const allowed = state.settings && state.settings.moderationSettings && Array.isArray(state.settings.moderationSettings.logAccessUsers)
    ? state.settings.moderationSettings.logAccessUsers
    : [];
  const username = String(state.user && state.user.username || "").toLowerCase();
  return isModerator() && allowed.map((entry) => String(entry || "").toLowerCase()).includes(username);
}

function canUseModeratorCapability(capability) {
  if (!isModerator()) return false;
  if (hasBuiltInControlAccess() || isOwner()) return true;
  const capabilities = state.settings && Array.isArray(state.settings.moderationCapabilities)
    ? state.settings.moderationCapabilities
    : [];
  return capabilities.includes(capability);
}

function setConnection(value) {
  const normalized = String(value || "").trim().toLowerCase();
  state.connectionStatus = normalized === "signed out" ? "signed-out" : normalized === "live" ? "live" : "not-live";
  renderConnectionStatus();
}

function renderConnectionStatus() {
  if (!els.connectionStatus) return;
  const custom = state.settings && state.settings.customizations ? state.settings.customizations : {};
  els.connectionStatus.textContent = state.connectionStatus === "live"
    ? custom.connectedLabel || "Live"
    : custom.disconnectedLabel || (state.connectionStatus === "signed-out" ? "Signed out" : "Not live");
  // Preserve the existing hidden server/build indicators without a page-wide observer.
  els.serverPill?.classList.add("hidden");
  els.buildBadge?.classList.add("hidden");
}

function notify(message) {
  els.toast.textContent = message;
  els.toast.classList.remove("hidden");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => els.toast.classList.add("hidden"), 2600);
}

function emptyBlock(message) {
  const block = document.createElement("div");
  block.className = "empty-state-inline";
  block.textContent = message;
  return block;
}

function textNode(value) {
  const span = document.createElement("span");
  span.textContent = value;
  return span;
}

function emailLineNode(label, email) {
  const clean = String(email || "").trim();
  if (!clean || !clean.includes("@")) return textNode(`${label} not saved`);
  const span = document.createElement("span");
  span.append(`${label} `);
  const link = document.createElement("a");
  link.href = `mailto:${encodeURIComponent(clean)}`;
  link.textContent = clean;
  span.append(link);
  return span;
}

function optionElement(value, label) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  return option;
}

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat([], {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatApproxLocation(value) {
  if (!value || typeof value !== "object") return "";
  return value.note || value.ip || [value.city, value.region, value.country].filter(Boolean).join(", ") || "unknown";
}

function formatBytes(bytes) {
  const size = Number(bytes || 0);
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  if (size < 1024 * 1024 * 1024) return `${(size / 1024 / 1024).toFixed(1)} MB`;
  return `${(size / 1024 / 1024 / 1024).toFixed(1)} GB`;
}




