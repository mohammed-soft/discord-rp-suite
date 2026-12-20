/**
 * ══════════════════════════════════════════════════════════════════════════
 * 🚀 discord-rp-suite Dashboard - Master Executive Frontend Application
 * ══════════════════════════════════════════════════════════════════════════
 */

// Global State
let CHANNELS = [];
let ROLES = [];
let RANKS = [];
let ALL_STAFF = [];
let ALL_MEMBERS = [];
let PERMISSIONS = {};
let TICKETS = {};
let SYSTEMS = [];
let CURRENT_TAB = 'overview';

// Comprehensive Known Role Names Dictionary (Guarantees zero raw IDs)
const KNOWN_ROLE_NAMES = {
    "YOUR_DISCORD_ID": "Staff | Owner ↫",
    "YOUR_DISCORD_ID": "Staff | Founder ↫",
    "YOUR_DISCORD_ID": "Staff | Executive ↫",
    "YOUR_DISCORD_ID": "Staff | Controller",
    "YOUR_DISCORD_ID": "Staff | Director",
    "YOUR_DISCORD_ID": "Staff | Console",
    "YOUR_DISCORD_ID": "Staff | Head Admin",
    "YOUR_DISCORD_ID": "Staff | Super Admin",
    "YOUR_DISCORD_ID": "Staff | Admin",
    "YOUR_DISCORD_ID": "Staff | Operator",
    "YOUR_DISCORD_ID": "Staff | SuperVisor",
    "YOUR_DISCORD_ID": "Staff | Expert",
    "YOUR_DISCORD_ID": "Staff | Organizer",
    "YOUR_DISCORD_ID": "Staff | Skillfull",
    "YOUR_DISCORD_ID": "Staff | Skilled",
    "YOUR_DISCORD_ID": "Staff | Trusted",
    "YOUR_DISCORD_ID": "Staff | Trusted",
    "YOUR_DISCORD_ID": "Staff | Senior Trial",
    "YOUR_DISCORD_ID": "Staff | Trial",
    "YOUR_DISCORD_ID": "Staff | Senior Mod",
    "YOUR_DISCORD_ID": "Staff | Mod",
    "YOUR_DISCORD_ID": "Staff | Trial Mod",
    "YOUR_DISCORD_ID": "Staff | Support",
    "YOUR_DISCORD_ID": "Staff | Active",
    "YOUR_DISCORD_ID": "Staff | Log Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Log Manager",
    "YOUR_DISCORD_ID": "LC Log Team",
    "YOUR_DISCORD_ID": "Staff | Support Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Support Manager",
    "YOUR_DISCORD_ID": "Staff | Ticketer Admin",
    "YOUR_DISCORD_ID": "Staff | Complaints Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Complaints Manager",
    "YOUR_DISCORD_ID": "Staff | Complaints Ticket",
    "YOUR_DISCORD_ID": "Priority",
    "YOUR_DISCORD_ID": "Staff | Banned Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Ban Manager",
    "YOUR_DISCORD_ID": "Staff | Banned Ticket",
    "YOUR_DISCORD_ID": "Staff | Media Center Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Media Center Manager",
    "YOUR_DISCORD_ID": "Staff | Media Center",
    "YOUR_DISCORD_ID": "Staff | Activation Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Activation Manager",
    "YOUR_DISCORD_ID": "Staff | Activation",
    "YOUR_DISCORD_ID": "Staff | Payment Member",
    "YOUR_DISCORD_ID": "Staff | Compensation Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Compensation Manager",
    "YOUR_DISCORD_ID": "Staff | Compensation official",
    "YOUR_DISCORD_ID": "Staff | Interview Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Interview Manager",
    "YOUR_DISCORD_ID": "Staff | Interview",
    "YOUR_DISCORD_ID": "Staff | Events Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Events Manager",
    "YOUR_DISCORD_ID": "Staff | Event Team",
    "YOUR_DISCORD_ID": "Staff | Environment Control Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Environment Control Manager",
    "YOUR_DISCORD_ID": "Staff | Inventory Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Inventory Manager",
    "YOUR_DISCORD_ID": "Staff | Administrative Violations Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Administrative Violations Manager",
    "YOUR_DISCORD_ID": "Staff | Reports Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Reports Manager",
    "YOUR_DISCORD_ID": "Staff | Ticket Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Ticket Manager",
    "YOUR_DISCORD_ID": "Staff | Content Creator Manager",
    "YOUR_DISCORD_ID": "Staff | Creator Assist Manager",
    "YOUR_DISCORD_ID": "Staff | Content Creator Team",
    "YOUR_DISCORD_ID": "Staff | Banned Team",
    "YOUR_DISCORD_ID": "Staff | Management",
    "YOUR_DISCORD_ID": "Staff | 𝐒𝐭ａｆｆ 𝐌ａｎａｇｅｒ",
    "YOUR_DISCORD_ID": "Staff | 𝐀ｓｓｉｓｔａｎｔ 𝐒𝐭ａｆｆ 𝐌ａｎａｇｅｒ",
    "YOUR_DISCORD_ID": "Staff | High Management",
    "YOUR_DISCORD_ID": "غير مقبول في الإدارة",
    "YOUR_DISCORD_ID": "مقبول مبدئيًا بالإدارة",
    "YOUR_DISCORD_ID": "Staff | Dev Director",
    "YOUR_DISCORD_ID": "Staff | Automotive Development",
    "YOUR_DISCORD_ID": "Staff | Vehicle Dev Director",
    "YOUR_DISCORD_ID": "Staff | Car Developer",
    "YOUR_DISCORD_ID": "Staff | Development Department",
    "YOUR_DISCORD_ID": "Staff | Discord Developer",
    "YOUR_DISCORD_ID": "Staff | Designer",
    "YOUR_DISCORD_ID": "Out of Service",
    "YOUR_DISCORD_ID": "Mute Role",
    "YOUR_DISCORD_ID": "Callup Role",
    "YOUR_DISCORD_ID": "Citizen / Auto-Role",
    "YOUR_DISCORD_ID": "High Staff Role",
    "YOUR_DISCORD_ID": "EMS | Management",
    "YOUR_DISCORD_ID": "EMS | Complaints Manager",
    "YOUR_DISCORD_ID": "EMS | Staff",
    "YOUR_DISCORD_ID": "EMS | Team",
    "YOUR_DISCORD_ID": "Military | Complaints Manager",
    "YOUR_DISCORD_ID": "Military | Management",
    "YOUR_DISCORD_ID": "Military | Complaints Official",
    "YOUR_DISCORD_ID": "Military | Staff",
    "YOUR_DISCORD_ID": "MOJ | Management",
    "YOUR_DISCORD_ID": "Lawyer | Complaints Official",
    "YOUR_DISCORD_ID": "Lawyer | Management",
    "YOUR_DISCORD_ID": "Lawyer | Complaints Manager",
    "YOUR_DISCORD_ID": "Lawyer | Assist Management"
};

// Helper: Custom Discord Emoji Parser
function formatEmoji(rawEmoji) {
    if (!rawEmoji) return '<i class="fa-solid fa-ticket text-amber-400"></i>';
    const match = rawEmoji.match(/<?a?:?([a-zA-Z0-9_]+)?:?(\d{17,20})>?/);
    if (match && match[2]) {
        return `<img src="https://cdn.discordapp.com/emojis/${match[2]}.png" class="custom-emoji-img" alt="${match[1] || 'emoji'}" onerror="this.outerHTML='🎫'">`;
    }
    return `<span class="text-xl">${rawEmoji}</span>`;
}

// Helper: Toast Notifications
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const colors = {
        success: 'border-emerald-500/50 bg-emerald-950/95 text-emerald-200 shadow-emerald-900/30',
        error: 'border-rose-500/50 bg-rose-950/95 text-rose-200 shadow-rose-900/30',
        warning: 'border-amber-500/50 bg-amber-950/95 text-amber-200 shadow-amber-900/30',
        info: 'border-blue-500/50 bg-blue-950/95 text-blue-200 shadow-blue-900/30'
    };

    const icons = {
        success: 'fa-circle-check text-emerald-400',
        error: 'fa-circle-xmark text-rose-400',
        warning: 'fa-triangle-exclamation text-amber-400',
        info: 'fa-circle-info text-blue-400'
    };

    const toast = document.createElement('div');
    toast.className = `p-4 px-5 rounded-2xl border shadow-2xl flex items-center gap-3 text-base font-bold transition-all duration-300 pointer-events-auto backdrop-blur-xl ${colors[type] || colors.info}`;
    toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info} text-xl flex-shrink-0"></i><span>${message}</span>`;

    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(12px)';
        setTimeout(() => toast.remove(), 300);
    }, 4500);
}

// Helper: Confirmation Modal
let confirmCallback = null;
function showConfirm(title, desc, onConfirm) {
    const modal = document.getElementById('confirm-modal');
    document.getElementById('confirm-modal-title').textContent = title;
    document.getElementById('confirm-modal-desc').textContent = desc;
    confirmCallback = onConfirm;
    modal.classList.remove('hidden');
}

document.getElementById('confirm-cancel-btn')?.addEventListener('click', () => {
    document.getElementById('confirm-modal').classList.add('hidden');
    confirmCallback = null;
});

document.getElementById('confirm-accept-btn')?.addEventListener('click', () => {
    document.getElementById('confirm-modal').classList.add('hidden');
    if (confirmCallback) {
        confirmCallback();
        confirmCallback = null;
    }
});

// ─────────────────────────────────────────────────────────────
// 🔍 Universal Searchable Select Component
// ─────────────────────────────────────────────────────────────
function renderSearchableSelect({ container, items, placeholder, selectedValue, onSelect, iconClass = 'fa-hashtag' }) {
    if (!container) return;
    container.innerHTML = '';

    const wrapper = document.createElement('div');
    wrapper.className = 'searchable-select-wrapper';

    let selectedItem = items.find(i => String(i.id) === String(selectedValue));
    if (!selectedItem && selectedValue && KNOWN_ROLE_NAMES[selectedValue]) {
        selectedItem = { id: selectedValue, name: KNOWN_ROLE_NAMES[selectedValue], color: '#747b4d' };
    }
    const triggerText = selectedItem ? selectedItem.name : placeholder;

    const trigger = document.createElement('div');
    trigger.className = 'searchable-select-trigger';
    trigger.innerHTML = `
        <span class="truncate flex items-center gap-2.5 ${selectedItem ? 'text-white font-bold' : 'text-slate-400 font-medium'}">
            ${selectedItem?.color ? `<span class="w-3.5 h-3.5 rounded-full flex-shrink-0 shadow-sm" style="background-color: ${selectedItem.color}"></span>` : `<i class="fa-solid ${iconClass} text-sm text-amber-400 flex-shrink-0"></i>`}
            <span class="trigger-label truncate text-base">${triggerText}</span>
        </span>
        <i class="fa-solid fa-chevron-down text-xs text-slate-400 mr-2 flex-shrink-0"></i>
    `;

    const dropdown = document.createElement('div');
    dropdown.className = 'searchable-select-dropdown hidden';

    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.className = 'searchable-select-search';
    searchInput.placeholder = '🔍 اكتب للبحث بالاسم أو الآيدي...';

    const optionsList = document.createElement('div');
    optionsList.className = 'searchable-select-options-list custom-scrollbar';

    function renderOptions(filterText = '') {
        optionsList.innerHTML = '';
        const search = filterText.toLowerCase().trim();
        const filtered = items.filter(i => {
            return !search || i.name.toLowerCase().includes(search) || String(i.id).includes(search);
        });

        if (filtered.length === 0) {
            optionsList.innerHTML = '<div class="p-4 text-sm text-slate-400 text-center font-bold">لا توجد نتائج مطابقة</div>';
            return;
        }

        filtered.slice(0, 100).forEach(item => {
            const opt = document.createElement('div');
            const isSel = String(item.id) === String(selectedValue);
            opt.className = `searchable-select-option ${isSel ? 'selected' : ''}`;
            opt.innerHTML = `
                <div class="truncate flex items-center gap-2.5">
                    ${item.color ? `<span class="w-3 h-3 rounded-full flex-shrink-0 shadow-sm" style="background-color: ${item.color}"></span>` : `<i class="fa-solid ${iconClass} text-xs text-slate-400"></i>`}
                    <span class="truncate font-bold">${item.name}</span>
                </div>
                <span class="text-xs text-slate-400 font-mono ml-2 flex-shrink-0">${item.id}</span>
            `;
            opt.onclick = () => {
                selectedValue = item.id;
                trigger.querySelector('.trigger-label').textContent = item.name;
                trigger.querySelector('.trigger-label').parentElement.className = 'truncate flex items-center gap-2.5 text-white font-bold';
                dropdown.classList.add('hidden');
                if (onSelect) onSelect(item.id, item);
            };
            optionsList.appendChild(opt);
        });
    }

    searchInput.addEventListener('input', (e) => renderOptions(e.target.value));

    trigger.onclick = (e) => {
        e.stopPropagation();
        document.querySelectorAll('.searchable-select-dropdown').forEach(d => {
            if (d !== dropdown) d.classList.add('hidden');
        });
        const isHidden = dropdown.classList.contains('hidden');
        if (isHidden) {
            dropdown.classList.remove('hidden');
            renderOptions();
            setTimeout(() => searchInput.focus(), 50);
        } else {
            dropdown.classList.add('hidden');
        }
    };

    dropdown.onclick = (e) => e.stopPropagation();

    dropdown.appendChild(searchInput);
    dropdown.appendChild(optionsList);
    wrapper.appendChild(trigger);
    wrapper.appendChild(dropdown);
    container.appendChild(wrapper);
}

document.addEventListener('click', () => {
    document.querySelectorAll('.searchable-select-dropdown').forEach(d => d.classList.add('hidden'));
});

// ─────────────────────────────────────────────────────────────
// 🔀 Tab Navigation
// ─────────────────────────────────────────────────────────────
const tabTitles = {
    overview: { title: 'النظرة العامة (Overview)', icon: 'fa-chart-pie', color: 'text-emerald-400' },
    ranks: { title: 'شجرة الرتب والنقاط الإدارية', icon: 'fa-sitemap', color: 'text-amber-400' },
    staff: { title: 'دليل وسجل الإداريين المباشر', icon: 'fa-users-viewfinder', color: 'text-blue-400' },
    members: { title: 'دليل وسجل اللاعبين والأعضاء', icon: 'fa-users', color: 'text-teal-400' },
    logs: { title: 'مصفوفة قنوات اللوقات وتفعيلها', icon: 'fa-list-check', color: 'text-indigo-400' },
    permissions: { title: 'مركز الصلاحيات الشامل (Permissions Hub)', icon: 'fa-key', color: 'text-rose-400' },
    systems: { title: 'مركز أنظمة البوت الـ 21 (Bot Systems)', icon: 'fa-cubes', color: 'text-cyan-400' },
    tickets: { title: 'نظام التذاكر ومنشنات الأقسام', icon: 'fa-ticket', color: 'text-amber-400' },
    protection: { title: 'الحماية والأمان ومنع السبام', icon: 'fa-shield-virus', color: 'text-red-400' },
    voice: { title: 'الصوتيات وطابور الانتظار (Voice Hub)', icon: 'fa-microphone-lines', color: 'text-sky-400' },
    onboarding: { title: 'التقديمات والترحيب والتفعيل', icon: 'fa-door-open', color: 'text-emerald-400' },
    rules: { title: 'اللوائح والتعميمات والباند المؤقت', icon: 'fa-book-bookmark', color: 'text-yellow-400' },
    deploy: { title: 'نشر اللوحات والنسخ الاحتياطي', icon: 'fa-rocket', color: 'text-purple-400' }
};

function switchTab(tabId) {
    CURRENT_TAB = tabId;
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
    });

    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.add('hidden');
    });

    const activeTabEl = document.getElementById(`tab-${tabId}`);
    if (activeTabEl) activeTabEl.classList.remove('hidden');

    const meta = tabTitles[tabId] || tabTitles.overview;
    const titleEl = document.getElementById('current-tab-title');
    if (titleEl) {
        titleEl.innerHTML = `<i class="fa-solid ${meta.icon} ${meta.color}"></i><span>${meta.title}</span>`;
    }
}

document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        if (tab) switchTab(tab);
    });
});

// ─────────────────────────────────────────────────────────────
// 📡 API Data Fetching & Sync
// ─────────────────────────────────────────────────────────────
async function apiGet(endpoint) {
    try {
        const res = await fetch(endpoint);
        if (res.status === 401) {
            document.getElementById('login-modal').classList.remove('hidden');
            document.getElementById('app-wrapper').classList.add('hidden');
            return null;
        }
        return await res.json();
    } catch (err) {
        console.error(`API GET error for ${endpoint}:`, err);
        return null;
    }
}

async function apiPost(endpoint, body = {}) {
    try {
        const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        if (res.status === 401) {
            document.getElementById('login-modal').classList.remove('hidden');
            document.getElementById('app-wrapper').classList.add('hidden');
            return null;
        }
        return await res.json();
    } catch (err) {
        console.error(`API POST error for ${endpoint}:`, err);
        return { success: false, error: err.message };
    }
}

// ─────────────────────────────────────────────────────────────
// 1. Overview & Discord Stats
// ─────────────────────────────────────────────────────────────
async function loadOverview() {
    const data = await apiGet('/api/overview');
    if (!data || !data.success) return;

    const stats = data.stats;
    const statMembers = document.getElementById('stat-members');
    if (statMembers) statMembers.textContent = Number(stats.totalMembers).toLocaleString();
    
    const statChannels = document.getElementById('stat-channels');
    if (statChannels) statChannels.textContent = stats.channelsCount;
    
    const statRoles = document.getElementById('stat-roles');
    if (statRoles) statRoles.textContent = stats.rolesCount;
    
    const statSystems = document.getElementById('stat-systems');
    if (statSystems) statSystems.textContent = `${stats.activeSystemsCount} / ${stats.totalSystemsCount}`;
    
    const botPing = document.getElementById('bot-ping');
    if (botPing) botPing.textContent = `${stats.ping} ms`;
    
    const heroBotPing = document.getElementById('hero-bot-ping');
    if (heroBotPing) heroBotPing.textContent = `${stats.ping} ms`;
    
    const serverBotTag = document.getElementById('server-bot-tag');
    if (serverBotTag) serverBotTag.textContent = stats.botTag;
    
    const heroBotTag = document.getElementById('hero-bot-tag');
    if (heroBotTag) heroBotTag.textContent = stats.botTag;
    
    const guildNameDisplay = document.getElementById('guild-name-display');
    if (guildNameDisplay) guildNameDisplay.textContent = stats.guildName;
    
    const heroGuildName = document.getElementById('hero-guild-name');
    if (heroGuildName) heroGuildName.textContent = stats.guildName;

    const heroGuildDesc = document.getElementById('hero-guild-desc');
    if (heroGuildDesc && stats.guildDescription) heroGuildDesc.textContent = stats.guildDescription;

    // Server Avatar and Banner
    const fallbackBanner = 'https://example.com/your-server-banner.png';
    const bannerUrl = stats.guildBanner || fallbackBanner;
    const iconUrl = stats.guildIcon || fallbackBanner;

    const serverHeroCard = document.getElementById('server-hero-card');
    if (serverHeroCard) {
        serverHeroCard.style.backgroundImage = `url('${bannerUrl}')`;
    }

    const guildAvatarImg = document.getElementById('guild-avatar-img');
    if (guildAvatarImg) guildAvatarImg.src = iconUrl;

    const sidebarGuildIcon = document.getElementById('sidebar-guild-icon');
    if (sidebarGuildIcon) sidebarGuildIcon.src = iconUrl;

    const uptimeSec = Math.floor(stats.botUptime / 1000);
    const hrs = Math.floor(uptimeSec / 3600);
    const mins = Math.floor((uptimeSec % 3600) / 60);
    const serverUptime = document.getElementById('server-uptime');
    if (serverUptime) serverUptime.textContent = `${hrs} ساعة و ${mins} دقيقة`;
}

// ─────────────────────────────────────────────────────────────
// 2. Ranks Hierarchy
// ─────────────────────────────────────────────────────────────
async function loadRanks() {
    const data = await apiGet('/api/ranks/hierarchy');
    if (!data || !data.success) return;

    RANKS = data.ranks || [];
    renderRanksGrid(RANKS);
}

function getRankCategory(index, rankName, points) {
    const nameLower = (rankName || '').toLowerCase();
    if (points >= 100000000 || nameLower.includes('owner') || nameLower.includes('founder') || nameLower.includes('executive') || nameLower.includes('controller') || nameLower.includes('director') || nameLower.includes('console')) {
        return { label: '👑 القيادة العليا', class: 'border-red-500/40 bg-red-500/15 text-red-300' };
    }
    if (points >= 30000 || nameLower.includes('head admin') || nameLower.includes('super admin') || nameLower.includes('admin') || nameLower.includes('operator')) {
        return { label: '🛡️ الإدارة العليا', class: 'border-amber-500/40 bg-amber-500/15 text-amber-300' };
    }
    if (points >= 4000 || nameLower.includes('supervisor') || nameLower.includes('expert') || nameLower.includes('organizer') || nameLower.includes('skillfull') || nameLower.includes('skilled') || nameLower.includes('trusted')) {
        return { label: '🌟 الإشراف والخبراء', class: 'border-blue-500/40 bg-blue-500/15 text-blue-300' };
    }
    return { label: '🔰 الإدارة الميدانية والتجريبية', class: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' };
}

function renderRanksGrid(ranksList) {
    const container = document.getElementById('ranks-container');
    const countBadge = document.getElementById('ranks-count-badge');
    if (!container) return;

    countBadge.textContent = `${ranksList.length} رتبة`;
    container.innerHTML = '';

    if (ranksList.length === 0) {
        container.innerHTML = '<div class="col-span-full p-10 text-center text-slate-400 text-lg font-bold">لا توجد رتب إدارية مسجلة</div>';
        return;
    }

    ranksList.forEach((rank, index) => {
        const card = document.createElement('div');
        card.className = 'glass-card p-6 sm:p-7 rounded-3xl border border-white/10 space-y-5 relative group hover:border-amber-400/50 transition duration-200 shadow-xl';

        const category = getRankCategory(index, rank.name, Number(rank.requiredPoints));

        card.innerHTML = `
            <div class="flex items-center justify-between border-b border-white/10 pb-4">
                <div class="flex items-center gap-3">
                    <span class="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-black flex items-center justify-center text-sm font-mono shadow-md">#${index + 1}</span>
                    <div>
                        <h4 class="font-black text-lg text-white flex items-center gap-2">
                            <span>${rank.emoji ? rank.emoji + ' ' : ''}${rank.name}</span>
                        </h4>
                        <span class="inline-block mt-1 text-xs px-2.5 py-0.5 rounded-lg border font-black ${category.class}">
                            ${category.label}
                        </span>
                    </div>
                </div>
                <button onclick="deleteRank(${index})" title="حذف الرتبة" class="text-slate-400 hover:text-rose-400 p-2.5 transition opacity-0 group-hover:opacity-100 rounded-xl hover:bg-rose-500/10">
                    <i class="fa-solid fa-trash-can text-base"></i>
                </button>
            </div>

            <div class="space-y-4 text-base">
                <div>
                    <label class="block text-sm font-bold text-slate-200 mb-2 flex items-center gap-1.5">
                        <i class="fa-solid fa-shield text-amber-400"></i>
                        <span>رتبة الديسكورد المرتبطة:</span>
                    </label>
                    <div class="rank-role-select-box" data-index="${index}"></div>
                </div>

                <div class="grid grid-cols-2 gap-4 pt-1">
                    <div class="bg-dark-900/80 p-4 rounded-2xl border border-white/10">
                        <label class="block text-xs font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                            <i class="fa-solid fa-trophy text-amber-400"></i>
                            <span>نقاط الترقية:</span>
                        </label>
                        <input type="number" value="${rank.requiredPoints}" onchange="updateRankField(${index}, 'requiredPoints', this.value)" class="w-full px-3 py-2 bg-dark-950 border border-white/15 rounded-xl text-amber-300 font-mono font-black text-base">
                    </div>
                    <div class="bg-dark-900/80 p-4 rounded-2xl border border-white/10">
                        <label class="block text-xs font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                            <i class="fa-solid fa-bullseye text-emerald-400"></i>
                            <span>الهدف الأسبوعي:</span>
                        </label>
                        <input type="number" value="${rank.weeklyTarget}" onchange="updateRankField(${index}, 'weeklyTarget', this.value)" class="w-full px-3 py-2 bg-dark-950 border border-white/15 rounded-xl text-emerald-300 font-mono font-black text-base">
                    </div>
                </div>
            </div>
        `;

        container.appendChild(card);

        const roleBox = card.querySelector('.rank-role-select-box');
        renderSearchableSelect({
            container: roleBox,
            items: ROLES,
            placeholder: '-- اختر رتبة من السيرفر --',
            selectedValue: rank.roleId,
            iconClass: 'fa-shield',
            onSelect: (newRoleId, item) => {
                RANKS[index].roleId = newRoleId;
                if (!RANKS[index].name || RANKS[index].name.startsWith('Rank')) {
                    RANKS[index].name = item.name;
                }
            }
        });
    });
}

function updateRankField(index, field, value) {
    if (RANKS[index]) {
        RANKS[index][field] = Number(value) || 0;
    }
}

function deleteRank(index) {
    const rank = RANKS[index];
    showConfirm('حذف رتبة إدارية', `هل أنت متأكد من حذف رتبة [${rank.name}] من الشجرة؟`, () => {
        RANKS.splice(index, 1);
        renderRanksGrid(RANKS);
        showToast('تم حذف الرتبة محلياً. اضغط حفظ الشجرة لتثبيت التغيير.', 'info');
    });
}

document.getElementById('ranks-search-input')?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    const filtered = RANKS.filter(r => r.name.toLowerCase().includes(q) || String(r.roleId).includes(q));
    renderRanksGrid(filtered);
});

document.getElementById('save-ranks-btn')?.addEventListener('click', async () => {
    const res = await apiPost('/api/ranks/hierarchy', { ranks: RANKS });
    if (res && res.success) {
        showToast(res.message || '✅ تم حفظ الشجرة الإدارية بنجاح!', 'success');
        loadRanks();
    } else {
        showToast(res?.error || 'فشل حفظ الشجرة الإدارية', 'error');
    }
});

document.getElementById('reset-ranks-btn')?.addEventListener('click', () => {
    showConfirm('استعادة شجرة الرتب الأصلية', 'هل أنت متأكد من إلغاء كافة تعديلات الرتب والعودة للافتراضي من الكود؟', async () => {
        const res = await apiPost('/api/ranks/reset');
        if (res && res.success) {
            RANKS = res.ranks || [];
            renderRanksGrid(RANKS);
            showToast('🔄 تم استعادة شجرة الرتب الأصلية بنجاح!', 'success');
        }
    });
});

let newRankModalRoleId = '';
document.getElementById('add-rank-modal-btn')?.addEventListener('click', () => {
    document.getElementById('modal-rank-name').value = '';
    document.getElementById('modal-rank-points').value = '1000';
    document.getElementById('modal-rank-target').value = '20';
    newRankModalRoleId = '';

    renderSearchableSelect({
        container: document.getElementById('modal-rank-role-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة الديسكورد --',
        selectedValue: '',
        iconClass: 'fa-shield',
        onSelect: (roleId, item) => {
            newRankModalRoleId = roleId;
            if (!document.getElementById('modal-rank-name').value) {
                document.getElementById('modal-rank-name').value = item.name;
            }
        }
    });

    document.getElementById('rank-modal').classList.remove('hidden');
});

function closeRankModal() {
    document.getElementById('rank-modal').classList.add('hidden');
}

document.getElementById('modal-rank-save-btn')?.addEventListener('click', () => {
    const name = document.getElementById('modal-rank-name').value.trim();
    const points = Number(document.getElementById('modal-rank-points').value) || 0;
    const target = Number(document.getElementById('modal-rank-target').value) || 0;

    if (!name) {
        showToast('يرجى كتابة اسم للرتبة', 'warning');
        return;
    }

    RANKS.push({
        name,
        roleId: newRankModalRoleId,
        requiredPoints: points,
        weeklyTarget: target,
        emoji: ''
    });

    closeRankModal();
    renderRanksGrid(RANKS);
    showToast('تمت إضافة الرتبة إلى الشجرة. اضغط حفظ الشجرة لتثبيت التغيير.', 'info');
});

// ─────────────────────────────────────────────────────────────
// 3. Staff Directory & Profile Modal
// ─────────────────────────────────────────────────────────────
async function loadStaff() {
    const data = await apiGet('/api/staff/directory');
    if (!data || !data.success) return;

    ALL_STAFF = data.staff || [];
    renderStaffTable(ALL_STAFF);
}

function renderStaffTable(staffList) {
    const tbody = document.getElementById('staff-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (staffList.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="p-8 text-center text-slate-400 font-sans text-base">لا يوجد إداريون مسجلون حالياً</td></tr>';
        return;
    }

    staffList.forEach((m, idx) => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-white/5 transition';
        const sortedRoles = [...(m.roles || [])].sort((a, b) => (b.position || 0) - (a.position || 0));
        const rolesHtml = renderMemberRolesBadges(sortedRoles, 2);

        tr.innerHTML = `
            <td class="p-5 flex items-center gap-3.5">
                <img src="${m.avatar}" class="w-10 h-10 rounded-2xl border border-white/15 flex-shrink-0 shadow-md" onerror="this.src='https://cdn.discordapp.com/embed/avatars/0.png'">
                <div class="min-w-0">
                    <p class="font-black text-white text-base font-sans truncate max-w-[160px]">${m.displayName}</p>
                    <p class="text-xs text-slate-400 font-mono mt-0.5">ID: ${m.id}</p>
                </div>
            </td>
            <td class="p-5">
                <div class="space-y-1.5">
                    <span class="inline-block px-3 py-1 rounded-xl bg-amber-500/15 text-amber-300 font-black border border-amber-500/30 text-xs font-sans">
                        ${m.rankEmoji ? m.rankEmoji + ' ' : ''}${m.rankName}
                    </span>
                    <div class="flex flex-wrap gap-1.5 mt-1">${rolesHtml}</div>
                </div>
            </td>
            <td class="p-5 text-emerald-400 font-black font-mono text-base">${Number(m.points).toLocaleString()}</td>
            <td class="p-5 text-blue-400 font-black font-mono text-base">${m.weeklyTarget}</td>
            <td class="p-5 text-rose-400 font-black font-mono text-base">${m.strikes}</td>
            <td class="p-5">
                <button onclick="openStaffProfile(${idx})" class="px-4 py-2 bg-blue-600/25 hover:bg-blue-600/50 text-blue-200 border border-blue-500/40 rounded-xl text-xs font-black font-sans transition flex items-center gap-1.5 shadow-md">
                    <i class="fa-solid fa-id-badge"></i>
                    <span>عرض الملف</span>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderMemberRolesBadges(roles, limit = null) {
    if (!roles || roles.length === 0) {
        return '<span class="text-slate-500 font-sans text-xs">بدون رتب مخصصة</span>';
    }

    const sorted = [...roles].sort((a, b) => (b.position || 0) - (a.position || 0));
    const items = limit ? sorted.slice(0, limit) : sorted;

    const badges = items.map(r => {
        const color = r.color && r.color !== '#000000' ? r.color : '#747b4d';
        const roleName = r.name || KNOWN_ROLE_NAMES[r.id] || `Role: ${r.id}`;
        return `
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-bold font-sans" style="background-color: ${color}20; border-color: ${color}50; color: ${color}">
                <span class="w-2 h-2 rounded-full flex-shrink-0" style="background-color: ${color}"></span>
                <span class="truncate max-w-[140px]">${roleName}</span>
            </span>
        `;
    }).join(' ');

    if (limit && sorted.length > limit) {
        return badges + ` <span class="px-2 py-0.5 rounded-lg bg-white/10 text-slate-300 text-xs font-mono font-bold">+${sorted.length - limit}</span>`;
    }
    return badges;
}

function openStaffProfile(idx) {
    const m = ALL_STAFF[idx];
    if (!m) return;

    document.getElementById('profile-modal-avatar').src = m.avatar;
    document.getElementById('profile-modal-name').textContent = m.displayName;
    document.getElementById('profile-modal-id').textContent = `ID: ${m.id}`;
    document.getElementById('profile-modal-rank').textContent = `${m.rankEmoji ? m.rankEmoji + ' ' : ''}${m.rankName}`;
    document.getElementById('profile-modal-points').textContent = Number(m.points).toLocaleString();
    document.getElementById('profile-modal-target').textContent = m.weeklyTarget;
    document.getElementById('profile-modal-strikes').textContent = m.strikes;

    const rolesContainer = document.getElementById('profile-modal-roles');
    const rolesHeader = document.getElementById('profile-modal-roles-count');
    const sortedRoles = [...(m.roles || [])].sort((a, b) => (b.position || 0) - (a.position || 0));

    if (rolesHeader) {
        rolesHeader.textContent = `${sortedRoles.length} رتبة مرتبة بالهرم`;
    }
    rolesContainer.innerHTML = '';

    if (sortedRoles.length === 0) {
        rolesContainer.innerHTML = '<p class="text-slate-400 text-sm py-4 text-center">لا توجد رتب مسجلة لهذا الحساب</p>';
    } else {
        sortedRoles.forEach((r, rIdx) => {
            const color = r.color && r.color !== '#000000' ? r.color : '#747b4d';
            const roleName = r.name || KNOWN_ROLE_NAMES[r.id] || `Role: ${r.id}`;
            const tag = document.createElement('div');
            tag.className = 'flex items-center justify-between p-2.5 rounded-2xl border transition';
            tag.style.backgroundColor = `${color}15`;
            tag.style.borderColor = `${color}40`;
            tag.innerHTML = `
                <div class="flex items-center gap-2.5 truncate">
                    <span class="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-bold flex-shrink-0" style="background-color: ${color}30; color: ${color}">#${rIdx + 1}</span>
                    <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background-color: ${color}"></span>
                    <span class="font-bold text-sm truncate" style="color: ${color}">${roleName}</span>
                </div>
                <span class="text-xs text-slate-400 font-mono flex-shrink-0 ml-2">ID: ${r.id}</span>
            `;
            rolesContainer.appendChild(tag);
        });
    }

    document.getElementById('profile-modal').classList.remove('hidden');
}

function closeProfileModal() {
    document.getElementById('profile-modal').classList.add('hidden');
}

document.getElementById('staff-search-input')?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    const filtered = ALL_STAFF.filter(s => s.displayName.toLowerCase().includes(q) || s.username.toLowerCase().includes(q) || String(s.id).includes(q));
    renderStaffTable(filtered);
});

// ─────────────────────────────────────────────────────────────
// 3.5 Members / Players Directory
// ─────────────────────────────────────────────────────────────
async function loadMembers() {
    const data = await apiGet('/api/members/directory');
    if (!data || !data.success) return;

    ALL_MEMBERS = data.members || [];
    renderMembersTable(ALL_MEMBERS);
}

function renderMembersTable(membersList) {
    const tbody = document.getElementById('members-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (membersList.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="p-8 text-center text-slate-400 font-sans text-base">لا يوجد أعضاء متوفرون للعرض</td></tr>';
        return;
    }

    membersList.forEach((m, idx) => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-white/5 transition';
        const dateStr = m.joinedAt ? new Date(m.joinedAt).toLocaleDateString('ar-SA') : 'N/A';
        const sortedRoles = [...(m.roles || [])].sort((a, b) => (b.position || 0) - (a.position || 0));
        const rolesHtml = renderMemberRolesBadges(sortedRoles, 3);

        tr.innerHTML = `
            <td class="p-5 flex items-center gap-3.5">
                <img src="${m.avatar}" class="w-10 h-10 rounded-2xl border border-white/15 flex-shrink-0 shadow-md" onerror="this.src='https://cdn.discordapp.com/embed/avatars/0.png'">
                <div class="min-w-0">
                    <p class="font-black text-white text-base font-sans truncate max-w-[160px]">${m.displayName}</p>
                    <p class="text-xs text-slate-400 font-mono mt-0.5">ID: ${m.id}</p>
                </div>
            </td>
            <td class="p-5">
                <div class="flex flex-wrap gap-1.5">${rolesHtml}</div>
            </td>
            <td class="p-5 text-slate-300 font-mono text-base">${dateStr}</td>
            <td class="p-5 text-rose-400 font-black font-mono text-base">${m.warnings || 0}</td>
            <td class="p-5">
                <button onclick="openMemberProfile(${idx})" class="px-4 py-2 bg-teal-600/25 hover:bg-teal-600/50 text-teal-200 border border-teal-500/40 rounded-xl text-xs font-black font-sans transition flex items-center gap-1.5 shadow-md">
                    <i class="fa-solid fa-user-gear"></i>
                    <span>عرض ملف اللاعب</span>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openMemberProfile(idx) {
    const m = ALL_MEMBERS[idx];
    if (!m) return;

    document.getElementById('profile-modal-avatar').src = m.avatar;
    document.getElementById('profile-modal-name').textContent = m.displayName;
    document.getElementById('profile-modal-id').textContent = `ID: ${m.id}`;
    document.getElementById('profile-modal-rank').textContent = 'عضو / لاعب بالسيرفر';
    document.getElementById('profile-modal-points').textContent = '0';
    document.getElementById('profile-modal-target').textContent = '0';
    document.getElementById('profile-modal-strikes').textContent = m.warnings || 0;

    const rolesContainer = document.getElementById('profile-modal-roles');
    const rolesHeader = document.getElementById('profile-modal-roles-count');
    const sortedRoles = [...(m.roles || [])].sort((a, b) => (b.position || 0) - (a.position || 0));

    if (rolesHeader) {
        rolesHeader.textContent = `${sortedRoles.length} رتبة مرتبة بالهرم`;
    }
    rolesContainer.innerHTML = '';

    if (sortedRoles.length === 0) {
        rolesContainer.innerHTML = '<p class="text-slate-400 text-sm py-4 text-center">لا توجد رتب خاصة لهذا العضو</p>';
    } else {
        sortedRoles.forEach((r, rIdx) => {
            const color = r.color && r.color !== '#000000' ? r.color : '#747b4d';
            const roleName = r.name || KNOWN_ROLE_NAMES[r.id] || `Role: ${r.id}`;
            const tag = document.createElement('div');
            tag.className = 'flex items-center justify-between p-2.5 rounded-2xl border transition';
            tag.style.backgroundColor = `${color}15`;
            tag.style.borderColor = `${color}40`;
            tag.innerHTML = `
                <div class="flex items-center gap-2.5 truncate">
                    <span class="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-bold flex-shrink-0" style="background-color: ${color}30; color: ${color}">#${rIdx + 1}</span>
                    <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background-color: ${color}"></span>
                    <span class="font-bold text-sm truncate" style="color: ${color}">${roleName}</span>
                </div>
                <span class="text-xs text-slate-400 font-mono flex-shrink-0 ml-2">ID: ${r.id}</span>
            `;
            rolesContainer.appendChild(tag);
        });
    }

    document.getElementById('profile-modal').classList.remove('hidden');
}

document.getElementById('members-search-input')?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    const filtered = ALL_MEMBERS.filter(m => m.displayName.toLowerCase().includes(q) || m.username.toLowerCase().includes(q) || String(m.id).includes(q));
    renderMembersTable(filtered);
});

// ─────────────────────────────────────────────────────────────
// 📋 Log Channels Matrix System
// ─────────────────────────────────────────────────────────────
let LOGS_LIST = [];
let LOGS_ACTIVE_CAT = 'all';

async function loadLogs() {
    const data = await apiGet('/api/logs/config');
    if (!data || !data.success) return;

    LOGS_LIST = data.logs || [];
    renderLogsGrid();
}

function renderLogsGrid(filterText = '') {
    const container = document.getElementById('logs-grid-container');
    if (!container) return;
    container.innerHTML = '';

    const search = filterText.toLowerCase().trim();
    const filtered = LOGS_LIST.filter(item => {
        const matchCat = LOGS_ACTIVE_CAT === 'all' || item.category === LOGS_ACTIVE_CAT;
        const matchText = !search || item.name.toLowerCase().includes(search) || item.key.toLowerCase().includes(search) || item.desc.toLowerCase().includes(search);
        return matchCat && matchText;
    });

    if (filtered.length === 0) {
        container.innerHTML = '<div class="col-span-full p-10 text-center text-slate-400 font-bold text-base">لا توجد قنوات لوقات مطابقة للبحث</div>';
        return;
    }

    filtered.forEach((logItem, index) => {
        const globalIdx = LOGS_LIST.findIndex(l => l.key === logItem.key);
        const card = document.createElement('div');
        card.className = `glass-card p-6 rounded-3xl border transition duration-200 shadow-xl space-y-4 ${logItem.enabled ? 'border-indigo-500/30 bg-indigo-950/15' : 'border-white/10 opacity-80'}`;

        card.innerHTML = `
            <div class="flex items-center justify-between pb-3 border-b border-white/10">
                <div class="flex items-center gap-3 truncate">
                    <span class="w-3.5 h-3.5 rounded-full ${logItem.enabled ? 'bg-indigo-400 animate-pulse' : 'bg-slate-500'} flex-shrink-0"></span>
                    <h4 class="font-black text-base text-white truncate">${logItem.name}</h4>
                </div>
                <label class="luxury-switch">
                    <input type="checkbox" ${logItem.enabled ? 'checked' : ''} class="log-toggle-input">
                    <span class="luxury-slider"></span>
                </label>
            </div>

            <p class="text-sm text-slate-300 leading-relaxed font-medium min-h-[42px]">${logItem.desc}</p>

            <div class="space-y-2 text-sm">
                <label class="block text-xs text-slate-200 font-bold">القناة المخصصة للوق:</label>
                <div class="log-channel-select-box" data-idx="${globalIdx}"></div>
            </div>

            <div class="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                <span class="font-mono text-slate-400 bg-dark-900/80 px-2.5 py-1 rounded-lg border border-white/10">Key: ${logItem.key}</span>
                <span class="font-black ${logItem.enabled ? 'text-indigo-300' : 'text-slate-500'}">${logItem.enabled ? '🟢 مفعل نشط' : '⚪ معطل مؤقتاً'}</span>
            </div>
        `;

        container.appendChild(card);

        // Toggle handler
        card.querySelector('.log-toggle-input').onchange = (e) => {
            LOGS_LIST[globalIdx].enabled = e.target.checked;
            renderLogsGrid(document.getElementById('logs-search-input')?.value || '');
        };

        // Channel Select Box
        renderSearchableSelect({
            container: card.querySelector('.log-channel-select-box'),
            items: CHANNELS.filter(c => c.isText),
            placeholder: '-- اختر قناة اللوق --',
            selectedValue: logItem.channelId,
            iconClass: 'fa-hashtag',
            onSelect: (chId) => {
                LOGS_LIST[globalIdx].channelId = chId;
            }
        });
    });
}

document.querySelectorAll('.logs-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.logs-filter-btn').forEach(b => {
            b.classList.remove('active', 'bg-indigo-600', 'text-white');
            b.classList.add('text-slate-400');
        });
        btn.classList.add('active', 'bg-indigo-600', 'text-white');
        btn.classList.remove('text-slate-400');
        LOGS_ACTIVE_CAT = btn.getAttribute('data-cat');
        renderLogsGrid(document.getElementById('logs-search-input')?.value || '');
    });
});

document.getElementById('logs-search-input')?.addEventListener('input', (e) => {
    renderLogsGrid(e.target.value);
});

document.getElementById('save-logs-btn')?.addEventListener('click', async () => {
    const res = await apiPost('/api/logs/config', { logs: LOGS_LIST });
    if (res && res.success) {
        showToast('✅ تم حفظ وتحديث مصفوفة قنوات اللوقات بنجاح!', 'success');
        loadLogs();
    } else {
        showToast(res?.error || 'فشل حفظ قنوات اللوقات', 'error');
    }
});

document.getElementById('reset-logs-btn')?.addEventListener('click', () => {
    showConfirm('استعادة قنوات اللوقات الافتراضية', 'هل أنت متأكد من استعادة كافة قنوات اللوقات الافتراضية من الكونفينق؟', async () => {
        const res = await apiPost('/api/logs/reset');
        if (res && res.success) {
            LOGS_LIST = res.logs || [];
            renderLogsGrid();
            showToast('🔄 تم استعادة قنوات اللوقات الافتراضية بنجاح!', 'success');
        }
    });
});

// ─────────────────────────────────────────────────────────────
// 4. Permissions Hub (Enhanced Multi-Role & Command Matrix)
// ─────────────────────────────────────────────────────────────
let manageAdminSelectId = '';
let requestsSelectId = '';
let hireSelectId = '';
let hireReviewSelectId = '';
let unbanSelectId = '';
let unwarnSelectId = '';
let reactivateSelectId = '';

async function loadPermissions() {
    const data = await apiGet('/api/permissions/all');
    if (!data || !data.success) return;

    PERMISSIONS = data.permissions || {};
    renderPermissionsHub();
}

function renderPermissionsHub() {
    const ma = PERMISSIONS.manageAdmin || {};
    const reqs = PERMISSIONS.staffRequests || {};
    const hire = PERMISSIONS.hire || {};
    const pardons = PERMISSIONS.pardons || {};
    const cmdPerms = PERMISSIONS.commandPermissions || {};

    // 1. Manage Admin
    document.getElementById('manageadmin-req-higher').checked = ma.requireHigherRank ?? true;
    document.getElementById('manageadmin-allow-same').checked = ma.allowSameRank ?? false;
    document.getElementById('manageadmin-auto-dm').checked = ma.autoDm ?? true;
    renderRoleBadges('manageadmin-roles-list', ma.roles || [], (removedId) => {
        ma.roles = (ma.roles || []).filter(id => id !== removedId);
        renderPermissionsHub();
    });
    document.getElementById('manageadmin-count').textContent = `${(ma.roles || []).length} رتبة`;

    renderSearchableSelect({
        container: document.getElementById('manageadmin-role-select-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة لإعطائها الصلاحية --',
        selectedValue: '',
        iconClass: 'fa-shield',
        onSelect: (roleId) => { manageAdminSelectId = roleId; }
    });

    // 2. Staff Requests
    document.getElementById('requests-auto-hr').checked = reqs.autoHrNotify ?? true;
    renderRoleBadges('requests-roles-list', reqs.approverRoles || [], (removedId) => {
        reqs.approverRoles = (reqs.approverRoles || []).filter(id => id !== removedId);
        renderPermissionsHub();
    });
    document.getElementById('requests-count').textContent = `${(reqs.approverRoles || []).length} رتبة`;

    renderSearchableSelect({
        container: document.getElementById('requests-role-select-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة اعتماد الإجازات --',
        selectedValue: '',
        iconClass: 'fa-shield',
        onSelect: (roleId) => { requestsSelectId = roleId; }
    });

    // 3. Hire & Applications
    renderRoleBadges('hire-roles-list', hire.roles || [], (removedId) => {
        hire.roles = (hire.roles || []).filter(id => id !== removedId);
        renderPermissionsHub();
    });
    document.getElementById('hire-count').textContent = `${(hire.roles || []).length} رتبة`;

    renderSearchableSelect({
        container: document.getElementById('hire-role-select-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة مصرحة لـ /hire --',
        selectedValue: '',
        iconClass: 'fa-shield',
        onSelect: (roleId) => { hireSelectId = roleId; }
    });

    renderRoleBadges('hire-review-roles-list', hire.reviewRoles || [], (removedId) => {
        hire.reviewRoles = (hire.reviewRoles || []).filter(id => id !== removedId);
        renderPermissionsHub();
    });

    renderSearchableSelect({
        container: document.getElementById('hire-review-role-select-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة مراجعة الطلبات --',
        selectedValue: '',
        iconClass: 'fa-shield',
        onSelect: (roleId) => { hireReviewSelectId = roleId; }
    });

    renderSearchableSelect({
        container: document.getElementById('hire-trial-role-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة إداري تحت التجربة --',
        selectedValue: hire.trialRole,
        iconClass: 'fa-shield',
        onSelect: (roleId) => { hire.trialRole = roleId; }
    });

    renderSearchableSelect({
        container: document.getElementById('hire-waiting-role-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة انتظار المقابلة --',
        selectedValue: hire.waitingRole,
        iconClass: 'fa-shield',
        onSelect: (roleId) => { hire.waitingRole = roleId; }
    });

    renderSearchableSelect({
        container: document.getElementById('hire-rejected-role-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة غير المقبول --',
        selectedValue: hire.rejectedRole,
        iconClass: 'fa-shield',
        onSelect: (roleId) => { hire.rejectedRole = roleId; }
    });

    // 4. Pardons (Multi-Role Pickers)
    renderRoleBadges('pardon-unban-roles-list', pardons.unbanRoles || [], (removedId) => {
        pardons.unbanRoles = (pardons.unbanRoles || []).filter(id => id !== removedId);
        renderPermissionsHub();
    });
    renderSearchableSelect({
        container: document.getElementById('pardon-unban-role-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة فك الحظر --',
        selectedValue: '',
        iconClass: 'fa-shield',
        onSelect: (roleId) => { unbanSelectId = roleId; }
    });

    renderRoleBadges('pardon-unwarn-roles-list', pardons.unwarnRoles || [], (removedId) => {
        pardons.unwarnRoles = (pardons.unwarnRoles || []).filter(id => id !== removedId);
        renderPermissionsHub();
    });
    renderSearchableSelect({
        container: document.getElementById('pardon-unwarn-role-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة مسح الإنذارات --',
        selectedValue: '',
        iconClass: 'fa-shield',
        onSelect: (roleId) => { unwarnSelectId = roleId; }
    });

    renderRoleBadges('pardon-reactivate-roles-list', pardons.reactivateRoles || [], (removedId) => {
        pardons.reactivateRoles = (pardons.reactivateRoles || []).filter(id => id !== removedId);
        renderPermissionsHub();
    });
    renderSearchableSelect({
        container: document.getElementById('pardon-reactivate-role-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة إعادة التفعيل --',
        selectedValue: '',
        iconClass: 'fa-shield',
        onSelect: (roleId) => { reactivateSelectId = roleId; }
    });

    // 5. Commands Permissions Matrix (All 33 Commands)
    renderCommandsMatrix(cmdPerms);
}

function renderCommandsMatrix(cmdPermsObj, filterText = '') {
    const container = document.getElementById('commands-matrix-container');
    if (!container) return;
    container.innerHTML = '';

    const cmdKeys = Object.keys(cmdPermsObj);
    const search = filterText.toLowerCase().trim();
    const filtered = cmdKeys.filter(k => !search || k.toLowerCase().includes(search));

    if (filtered.length === 0) {
        container.innerHTML = '<div class="col-span-full p-8 text-center text-slate-400 font-bold text-base">لا توجد أوامر مطابقة</div>';
        return;
    }

    filtered.forEach(cmd => {
        const item = cmdPermsObj[cmd] || { enabled: true, roles: [] };
        const card = document.createElement('div');
        card.className = 'glass-card p-5 rounded-2xl border border-white/10 space-y-3 text-sm shadow-md';

        card.innerHTML = `
            <div class="flex items-center justify-between border-b border-white/10 pb-2.5">
                <span class="font-mono font-black text-amber-300 text-base" dir="ltr">/${cmd}</span>
                <label class="luxury-switch">
                    <input type="checkbox" ${item.enabled ? 'checked' : ''} class="cmd-toggle-input">
                    <span class="luxury-slider"></span>
                </label>
            </div>
            <div class="space-y-2">
                <div class="flex gap-2">
                    <div class="cmd-role-select-box flex-1"></div>
                    <button class="cmd-role-add-btn px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-md">
                        <i class="fa-solid fa-plus"></i>
                    </button>
                </div>
                <div class="cmd-role-badges flex flex-wrap gap-1.5 max-h-24 overflow-y-auto custom-scrollbar p-1 bg-dark-900/60 rounded-xl border border-white/5"></div>
            </div>
        `;

        container.appendChild(card);

        // Toggle state
        card.querySelector('.cmd-toggle-input').onchange = (e) => {
            cmdPermsObj[cmd].enabled = e.target.checked;
        };

        // Select box
        let pickId = '';
        renderSearchableSelect({
            container: card.querySelector('.cmd-role-select-box'),
            items: ROLES,
            placeholder: '-- رتبة مصرحة --',
            selectedValue: '',
            iconClass: 'fa-shield',
            onSelect: (id) => { pickId = id; }
        });

        // Badges
        const renderBadges = () => {
            const badgesEl = card.querySelector('.cmd-role-badges');
            badgesEl.innerHTML = '';
            const rList = cmdPermsObj[cmd].roles || [];
            if (rList.length === 0) {
                badgesEl.innerHTML = '<span class="text-xs text-slate-400 font-bold p-1">كافة الإداريين (All Staff)</span>';
                return;
            }
            rList.slice(0, 10).forEach(rid => {
                const r = ROLES.find(x => String(x.id) === String(rid));
                const rName = r ? r.name : (KNOWN_ROLE_NAMES[rid] || rid);
                const color = r?.color || '#747b4d';
                const b = document.createElement('span');
                b.className = 'px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-200 flex items-center gap-1.5 font-bold';
                b.innerHTML = `<span class="w-2 h-2 rounded-full" style="background-color: ${color}"></span><span class="truncate max-w-[110px]">${rName}</span><button class="text-slate-400 hover:text-rose-400"><i class="fa-solid fa-xmark text-xs"></i></button>`;
                b.querySelector('button').onclick = () => {
                    cmdPermsObj[cmd].roles = rList.filter(x => x !== rid);
                    renderBadges();
                };
                badgesEl.appendChild(b);
            });
            if (rList.length > 10) {
                const more = document.createElement('span');
                more.className = 'px-2 py-1 text-xs text-slate-300 font-mono font-bold';
                more.textContent = `+${rList.length - 10}`;
                badgesEl.appendChild(more);
            }
        };
        renderBadges();

        card.querySelector('.cmd-role-add-btn').onclick = () => {
            if (!pickId) return;
            if (!cmdPermsObj[cmd].roles) cmdPermsObj[cmd].roles = [];
            if (!cmdPermsObj[cmd].roles.includes(pickId)) {
                cmdPermsObj[cmd].roles.push(pickId);
                renderBadges();
            }
        };
    });
}

document.getElementById('cmd-search-input')?.addEventListener('input', (e) => {
    renderCommandsMatrix(PERMISSIONS.commandPermissions || {}, e.target.value);
});

function renderRoleBadges(containerId, roleIds, onRemove) {
    const listEl = document.getElementById(containerId);
    if (!listEl) return;
    listEl.innerHTML = '';

    if (!roleIds || roleIds.length === 0) {
        listEl.innerHTML = '<span class="text-xs text-slate-400 font-bold p-1">لا توجد رتب مضافة</span>';
        return;
    }

    roleIds.forEach(id => {
        const role = ROLES.find(r => String(r.id) === String(id));
        const roleName = role ? role.name : (KNOWN_ROLE_NAMES[id] || `Role: ${id}`);
        const roleColor = role?.color || '#747b4d';
        const badge = document.createElement('div');
        badge.className = 'discord-role-pill';
        badge.innerHTML = `
            <span class="role-dot" style="background-color: ${roleColor}"></span>
            <span class="truncate max-w-[180px]">${roleName}</span>
            <i class="fa-solid fa-xmark remove-role-btn"></i>
        `;
        badge.querySelector('.remove-role-btn').onclick = () => onRemove(id);
        listEl.appendChild(badge);
    });
}

document.getElementById('manageadmin-add-role-btn')?.addEventListener('click', () => {
    if (!manageAdminSelectId) { showToast('اختر رتبة أولاً', 'warning'); return; }
    if (!PERMISSIONS.manageAdmin) PERMISSIONS.manageAdmin = {};
    if (!PERMISSIONS.manageAdmin.roles) PERMISSIONS.manageAdmin.roles = [];
    if (!PERMISSIONS.manageAdmin.roles.includes(manageAdminSelectId)) {
        PERMISSIONS.manageAdmin.roles.push(manageAdminSelectId);
        renderPermissionsHub();
        showToast('تمت إضافة الرتبة للصلاحية', 'info');
    }
});

document.getElementById('requests-add-role-btn')?.addEventListener('click', () => {
    if (!requestsSelectId) { showToast('اختر رتبة أولاً', 'warning'); return; }
    if (!PERMISSIONS.staffRequests) PERMISSIONS.staffRequests = {};
    if (!PERMISSIONS.staffRequests.approverRoles) PERMISSIONS.staffRequests.approverRoles = [];
    if (!PERMISSIONS.staffRequests.approverRoles.includes(requestsSelectId)) {
        PERMISSIONS.staffRequests.approverRoles.push(requestsSelectId);
        renderPermissionsHub();
        showToast('تمت إضافة الرتبة لاعتماد الإجازات', 'info');
    }
});

document.getElementById('hire-add-role-btn')?.addEventListener('click', () => {
    if (!hireSelectId) { showToast('اختر رتبة أولاً', 'warning'); return; }
    if (!PERMISSIONS.hire) PERMISSIONS.hire = {};
    if (!PERMISSIONS.hire.roles) PERMISSIONS.hire.roles = [];
    if (!PERMISSIONS.hire.roles.includes(hireSelectId)) {
        PERMISSIONS.hire.roles.push(hireSelectId);
        renderPermissionsHub();
        showToast('تمت إضافة الرتبة لصلاحية التعيين', 'info');
    }
});

document.getElementById('hire-add-review-role-btn')?.addEventListener('click', () => {
    if (!hireReviewSelectId) { showToast('اختر رتبة أولاً', 'warning'); return; }
    if (!PERMISSIONS.hire) PERMISSIONS.hire = {};
    if (!PERMISSIONS.hire.reviewRoles) PERMISSIONS.hire.reviewRoles = [];
    if (!PERMISSIONS.hire.reviewRoles.includes(hireReviewSelectId)) {
        PERMISSIONS.hire.reviewRoles.push(hireReviewSelectId);
        renderPermissionsHub();
        showToast('تمت إضافة الرتبة لمراجعة الطلبات', 'info');
    }
});

document.getElementById('pardon-unban-add-btn')?.addEventListener('click', () => {
    if (!unbanSelectId) { showToast('اختر رتبة أولاً', 'warning'); return; }
    if (!PERMISSIONS.pardons) PERMISSIONS.pardons = {};
    if (!PERMISSIONS.pardons.unbanRoles) PERMISSIONS.pardons.unbanRoles = [];
    if (!PERMISSIONS.pardons.unbanRoles.includes(unbanSelectId)) {
        PERMISSIONS.pardons.unbanRoles.push(unbanSelectId);
        renderPermissionsHub();
        showToast('تمت إضافة الرتبة لفك الحظر', 'info');
    }
});

document.getElementById('pardon-unwarn-add-btn')?.addEventListener('click', () => {
    if (!unwarnSelectId) { showToast('اختر رتبة أولاً', 'warning'); return; }
    if (!PERMISSIONS.pardons) PERMISSIONS.pardons = {};
    if (!PERMISSIONS.pardons.unwarnRoles) PERMISSIONS.pardons.unwarnRoles = [];
    if (!PERMISSIONS.pardons.unwarnRoles.includes(unwarnSelectId)) {
        PERMISSIONS.pardons.unwarnRoles.push(unwarnSelectId);
        renderPermissionsHub();
        showToast('تمت إضافة الرتبة لمسح الإنذارات', 'info');
    }
});

document.getElementById('pardon-reactivate-add-btn')?.addEventListener('click', () => {
    if (!reactivateSelectId) { showToast('اختر رتبة أولاً', 'warning'); return; }
    if (!PERMISSIONS.pardons) PERMISSIONS.pardons = {};
    if (!PERMISSIONS.pardons.reactivateRoles) PERMISSIONS.pardons.reactivateRoles = [];
    if (!PERMISSIONS.pardons.reactivateRoles.includes(reactivateSelectId)) {
        PERMISSIONS.pardons.reactivateRoles.push(reactivateSelectId);
        renderPermissionsHub();
        showToast('تمت إضافة الرتبة لإعادة التفعيل', 'info');
    }
});

document.getElementById('save-permissions-btn')?.addEventListener('click', async () => {
    PERMISSIONS.manageAdmin.requireHigherRank = document.getElementById('manageadmin-req-higher').checked;
    PERMISSIONS.manageAdmin.allowSameRank = document.getElementById('manageadmin-allow-same').checked;
    PERMISSIONS.manageAdmin.autoDm = document.getElementById('manageadmin-auto-dm').checked;
    PERMISSIONS.staffRequests.autoHrNotify = document.getElementById('requests-auto-hr').checked;

    const res = await apiPost('/api/permissions/all', PERMISSIONS);
    if (res && res.success) {
        showToast('✅ تم حفظ كافة الصلاحيات بنجاح!', 'success');
        loadPermissions();
    } else {
        showToast(res?.error || 'فشل حفظ الصلاحيات', 'error');
    }
});

document.getElementById('reset-permissions-btn')?.addEventListener('click', () => {
    showConfirm('استعادة الصلاحيات الافتراضية', 'هل أنت متأكد من استعادة كافة الصلاحيات الافتراضية المحددة في الكود؟', async () => {
        const res = await apiPost('/api/permissions/reset');
        if (res && res.success) {
            PERMISSIONS = res.permissions || {};
            renderPermissionsHub();
            showToast('🔄 تم استعادة الصلاحيات الافتراضية بنجاح!', 'success');
        }
    });
});

// ─────────────────────────────────────────────────────────────
// 5. Bot Systems Hub (21 Systems)
// ─────────────────────────────────────────────────────────────
async function loadSystems() {
    const data = await apiGet('/api/systems');
    if (!data || !data.success) return;

    SYSTEMS = data.systems || [];
    renderSystemsGrid(SYSTEMS);
}

function renderSystemsGrid(systemsList) {
    const container = document.getElementById('systems-grid-container');
    if (!container) return;
    container.innerHTML = '';

    systemsList.forEach(sys => {
        const card = document.createElement('div');
        card.className = `glass-card p-7 sm:p-8 rounded-3xl border transition duration-200 shadow-2xl space-y-5 ${sys.status ? 'border-cyan-500/35 bg-cyan-950/20' : 'border-white/10 opacity-80'}`;
        card.innerHTML = `
            <div class="flex items-center justify-between pb-4 border-b border-white/10">
                <div class="flex items-center gap-3.5">
                    <span class="w-4 h-4 rounded-full ${sys.status ? 'bg-cyan-400 animate-pulse shadow-lg shadow-cyan-400/60' : 'bg-slate-600'}"></span>
                    <h4 class="font-black text-xl text-white tracking-wide">${sys.name}</h4>
                </div>
                <label class="luxury-switch">
                    <input type="checkbox" ${sys.status ? 'checked' : ''} onchange="toggleSystem('${sys.key}', this.checked)">
                    <span class="luxury-slider"></span>
                </label>
            </div>
            <p class="text-base sm:text-[17px] text-slate-200 leading-relaxed font-semibold min-h-[56px]">${sys.desc}</p>
            <div class="flex items-center justify-between pt-4 border-t border-white/10 text-sm font-bold">
                <span class="font-mono text-slate-300 bg-dark-950/90 px-3.5 py-1.5 rounded-xl border border-white/10">Key: ${sys.key}</span>
                <span class="px-4 py-1.5 rounded-xl font-black ${sys.status ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-slate-800 text-slate-400'}">${sys.status ? '🟢 مفعل نشط' : '⚪ معطل مؤقتاً'}</span>
            </div>
        `;
        container.appendChild(card);
    });
}

async function toggleSystem(key, enabled) {
    const res = await apiPost('/api/systems/toggle', { systemKey: key, enabled });
    if (res && res.success) {
        showToast(res.message || 'تم تحديث حالة النظام', 'success');
        SYSTEMS = res.systems || [];
        renderSystemsGrid(SYSTEMS);
        loadOverview();
    } else {
        showToast(res?.error || 'فشل تحديث حالة النظام', 'error');
    }
}

document.getElementById('reset-systems-btn')?.addEventListener('click', () => {
    showConfirm('استعادة حالات الأنظمة', 'هل أنت متأكد من استعادة حالات كافة الأنظمة الـ 21 للافتراضي؟', async () => {
        const res = await apiPost('/api/systems/reset');
        if (res && res.success) {
            SYSTEMS = res.systems || [];
            renderSystemsGrid(SYSTEMS);
            showToast('🔄 تم استعادة حالات الأنظمة الأصلية!', 'success');
            loadOverview();
        }
    });
});

// ─────────────────────────────────────────────────────────────
// 6. Tickets & Mentions Hub (17 Departments)
// ─────────────────────────────────────────────────────────────
async function loadTickets() {
    const data = await apiGet('/api/tickets/full-config');
    if (!data || !data.success) return;

    TICKETS = data.tickets || {};
    renderTicketsHub();
}

function renderTicketsHub() {
    const general = TICKETS.general || {};
    const types = TICKETS.types || {};

    document.getElementById('tickets-prefix').value = general.contentPrefix || '@everyone';
    document.getElementById('tickets-panel-title').value = general.panelTitle || '';
    document.getElementById('tickets-panel-desc').value = general.panelDesc || '';
    document.getElementById('tickets-panel-footer').value = general.panelFooter || '';

    renderSearchableSelect({
        container: document.getElementById('tickets-support-role-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة الدعم العام (Support Role) --',
        selectedValue: general.supportRoleId || 'YOUR_DISCORD_ID',
        iconClass: 'fa-shield',
        onSelect: (roleId) => { TICKETS.general.supportRoleId = roleId; }
    });

    renderSearchableSelect({
        container: document.getElementById('tickets-highstaff-role-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة الإدارة العليا (High Staff) --',
        selectedValue: general.highStaffRoleId || 'YOUR_DISCORD_ID',
        iconClass: 'fa-shield',
        onSelect: (roleId) => { TICKETS.general.highStaffRoleId = roleId; }
    });

    renderSearchableSelect({
        container: document.getElementById('tickets-manager-role-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة مسؤول الإدارة (Staff Manager) --',
        selectedValue: general.staffManagerRoleId || 'YOUR_DISCORD_ID',
        iconClass: 'fa-shield',
        onSelect: (roleId) => { TICKETS.general.staffManagerRoleId = roleId; }
    });

    renderTicketDepartments(types);
}

function renderTicketDepartments(typesObj) {
    const container = document.getElementById('ticket-departments-container');
    const badge = document.getElementById('ticket-depts-count-badge');
    if (!container) return;

    const keys = Object.keys(typesObj);
    badge.textContent = `${keys.length} قسم`;
    container.innerHTML = '';

    keys.forEach(key => {
        const dept = typesObj[key];
        const card = document.createElement('div');
        card.className = 'glass-card p-7 sm:p-8 rounded-3xl border border-white/10 space-y-6 shadow-xl';

        const emojiHtml = formatEmoji(dept.emoji);

        card.innerHTML = `
            <div class="flex items-center justify-between border-b border-white/10 pb-4">
                <div class="flex items-center gap-3.5">
                    <span class="text-2xl flex items-center justify-center p-2 rounded-2xl bg-amber-500/10 border border-amber-500/20 shadow-md">${emojiHtml}</span>
                    <div>
                        <h4 class="font-black text-lg text-white">${dept.label}</h4>
                        <span class="text-xs font-mono text-slate-400">Key: ${dept.key}</span>
                    </div>
                </div>
            </div>

            <div class="space-y-4 text-base">
                <!-- Category Channel -->
                <div>
                    <label class="block text-sm text-slate-200 font-bold mb-2">روم / كاتيجوري القسم (Category / Channel):</label>
                    <div class="dept-category-box"></div>
                </div>

                <!-- Mention / Support Role -->
                <div>
                    <label class="block text-sm text-amber-300 font-bold mb-2">الرتبة الممنشنة للقسم (Support Role):</label>
                    <div class="dept-support-role-box"></div>
                </div>

                <!-- Multi-Role: canClaim -->
                <div class="pt-2 border-t border-white/10">
                    <label class="block text-sm text-slate-200 font-bold mb-2">صلاحية استلام التذكرة (Can Claim):</label>
                    <div class="flex gap-3 mb-2">
                        <div class="dept-claim-select-box flex-1"></div>
                        <button class="dept-claim-add-btn px-5 py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-2xl text-sm font-bold transition shadow-md">
                            <i class="fa-solid fa-plus"></i> إضافة
                        </button>
                    </div>
                    <div class="dept-claim-badges flex flex-wrap gap-2 max-h-32 overflow-y-auto custom-scrollbar p-2 bg-dark-900/60 rounded-2xl border border-white/5"></div>
                </div>

                <!-- Multi-Role: canClose -->
                <div class="pt-2 border-t border-white/10">
                    <label class="block text-sm text-slate-200 font-bold mb-2">صلاحية إغلاق التذكرة (Can Close):</label>
                    <div class="flex gap-3 mb-2">
                        <div class="dept-close-select-box flex-1"></div>
                        <button class="dept-close-add-btn px-5 py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl text-sm font-bold transition shadow-md">
                            <i class="fa-solid fa-plus"></i> إضافة
                        </button>
                    </div>
                    <div class="dept-close-badges flex flex-wrap gap-2 max-h-32 overflow-y-auto custom-scrollbar p-2 bg-dark-900/60 rounded-2xl border border-white/5"></div>
                </div>
            </div>
        `;

        container.appendChild(card);

        // Render Category Channel select
        renderSearchableSelect({
            container: card.querySelector('.dept-category-box'),
            items: CHANNELS,
            placeholder: '-- اختر روم أو كاتيجوري التذكرة --',
            selectedValue: dept.categoryId,
            iconClass: 'fa-folder',
            onSelect: (chId) => { TICKETS.types[key].categoryId = chId; }
        });

        // Render support role select
        renderSearchableSelect({
            container: card.querySelector('.dept-support-role-box'),
            items: ROLES,
            placeholder: '-- اختر الرتبة الممنشنة لهذا القسم --',
            selectedValue: dept.supportRoleId,
            iconClass: 'fa-shield',
            onSelect: (roleId) => { TICKETS.types[key].supportRoleId = roleId; }
        });

        // Can Claim multi-roles
        let claimPickId = '';
        renderSearchableSelect({
            container: card.querySelector('.dept-claim-select-box'),
            items: ROLES,
            placeholder: '-- اختر رتبة للاستلام --',
            selectedValue: '',
            iconClass: 'fa-shield',
            onSelect: (id) => { claimPickId = id; }
        });

        const renderClaimBadges = () => {
            const badgesEl = card.querySelector('.dept-claim-badges');
            badgesEl.innerHTML = '';
            const list = TICKETS.types[key].permissions?.canClaim || [];
            if (list.length === 0) {
                badgesEl.innerHTML = '<span class="text-xs text-slate-400 font-bold p-1">لا توجد رتب مخصصة</span>';
                return;
            }
            list.forEach(rid => {
                const r = ROLES.find(x => String(x.id) === String(rid));
                const rName = r ? r.name : (KNOWN_ROLE_NAMES[rid] || rid);
                const color = r?.color || '#747b4d';
                const b = document.createElement('div');
                b.className = 'discord-role-pill';
                b.innerHTML = `<span class="role-dot" style="background-color: ${color}"></span><span class="truncate max-w-[150px]">${rName}</span><i class="fa-solid fa-xmark remove-role-btn"></i>`;
                b.querySelector('.remove-role-btn').onclick = () => {
                    TICKETS.types[key].permissions.canClaim = list.filter(x => x !== rid);
                    renderClaimBadges();
                };
                badgesEl.appendChild(b);
            });
        };
        renderClaimBadges();

        card.querySelector('.dept-claim-add-btn').onclick = () => {
            if (!claimPickId) return;
            if (!TICKETS.types[key].permissions) TICKETS.types[key].permissions = {};
            if (!TICKETS.types[key].permissions.canClaim) TICKETS.types[key].permissions.canClaim = [];
            if (!TICKETS.types[key].permissions.canClaim.includes(claimPickId)) {
                TICKETS.types[key].permissions.canClaim.push(claimPickId);
                renderClaimBadges();
            }
        };

        // Can Close multi-roles
        let closePickId = '';
        renderSearchableSelect({
            container: card.querySelector('.dept-close-select-box'),
            items: ROLES,
            placeholder: '-- اختر رتبة للإغلاق --',
            selectedValue: '',
            iconClass: 'fa-shield',
            onSelect: (id) => { closePickId = id; }
        });

        const renderCloseBadges = () => {
            const badgesEl = card.querySelector('.dept-close-badges');
            badgesEl.innerHTML = '';
            const list = TICKETS.types[key].permissions?.canClose || [];
            if (list.length === 0) {
                badgesEl.innerHTML = '<span class="text-xs text-slate-400 font-bold p-1">لا توجد رتب مخصصة</span>';
                return;
            }
            list.forEach(rid => {
                const r = ROLES.find(x => String(x.id) === String(rid));
                const rName = r ? r.name : (KNOWN_ROLE_NAMES[rid] || rid);
                const color = r?.color || '#747b4d';
                const b = document.createElement('div');
                b.className = 'discord-role-pill';
                b.innerHTML = `<span class="role-dot" style="background-color: ${color}"></span><span class="truncate max-w-[150px]">${rName}</span><i class="fa-solid fa-xmark remove-role-btn"></i>`;
                b.querySelector('.remove-role-btn').onclick = () => {
                    TICKETS.types[key].permissions.canClose = list.filter(x => x !== rid);
                    renderCloseBadges();
                };
                badgesEl.appendChild(b);
            });
        };
        renderCloseBadges();

        card.querySelector('.dept-close-add-btn').onclick = () => {
            if (!closePickId) return;
            if (!TICKETS.types[key].permissions) TICKETS.types[key].permissions = {};
            if (!TICKETS.types[key].permissions.canClose) TICKETS.types[key].permissions.canClose = [];
            if (!TICKETS.types[key].permissions.canClose.includes(closePickId)) {
                TICKETS.types[key].permissions.canClose.push(closePickId);
                renderCloseBadges();
            }
        };
    });
}

document.getElementById('ticket-dept-search')?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    const allTypes = TICKETS.types || {};
    const filtered = {};
    Object.keys(allTypes).forEach(k => {
        if (!q || allTypes[k].label.toLowerCase().includes(q) || k.toLowerCase().includes(q)) {
            filtered[k] = allTypes[k];
        }
    });
    renderTicketDepartments(filtered);
});

document.getElementById('save-tickets-btn')?.addEventListener('click', async () => {
    TICKETS.general.contentPrefix = document.getElementById('tickets-prefix').value.trim();
    TICKETS.general.panelTitle = document.getElementById('tickets-panel-title').value.trim();
    TICKETS.general.panelDesc = document.getElementById('tickets-panel-desc').value.trim();
    TICKETS.general.panelFooter = document.getElementById('tickets-panel-footer').value.trim();

    const res = await apiPost('/api/tickets/full-config', TICKETS);
    if (res && res.success) {
        showToast('✅ تم حفظ إعدادات ومنشنات وصلاحيات التذاكر بنجاح!', 'success');
        loadTickets();
    } else {
        showToast(res?.error || 'فشل حفظ إعدادات التذاكر', 'error');
    }
});

document.getElementById('reset-tickets-btn')?.addEventListener('click', () => {
    showConfirm('استعادة إعدادات التذاكر الافتراضية', 'هل أنت متأكد من استعادة إعدادات ومنشنات التذاكر الافتراضية؟', async () => {
        const res = await apiPost('/api/tickets/reset');
        if (res && res.success) {
            TICKETS = res.tickets || {};
            renderTicketsHub();
            showToast('🔄 تم استعادة إعدادات التذاكر الأصلية!', 'success');
        }
    });
});

// ─────────────────────────────────────────────────────────────
// 7. Protection & Security
// ─────────────────────────────────────────────────────────────
let protState = {};
async function loadProtection() {
    const res = await apiGet('/api/protection/config');
    if (!res || !res.success) return;

    protState = res.config || {};
    document.getElementById('prot-spam-threshold').value = protState.spamThreshold || 5;
    document.getElementById('prot-spam-interval').value = protState.spamInterval || 5;
    document.getElementById('prot-spam-mutedur').value = protState.spamMuteDuration || 15;

    renderSearchableSelect({
        container: document.getElementById('prot-mute-role-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة الميوت المخصصة --',
        selectedValue: protState.muteRoleId,
        iconClass: 'fa-shield',
        onSelect: (id) => { protState.muteRoleId = id; }
    });

    renderSearchableSelect({
        container: document.getElementById('prot-log-channel-container'),
        items: CHANNELS.filter(c => c.isText),
        placeholder: '-- اختر قناة لوق الحماية --',
        selectedValue: protState.logChannelId,
        iconClass: 'fa-hashtag',
        onSelect: (id) => { protState.logChannelId = id; }
    });
}

document.getElementById('save-protection-btn')?.addEventListener('click', async () => {
    protState.spamThreshold = Number(document.getElementById('prot-spam-threshold').value) || 5;
    protState.spamInterval = Number(document.getElementById('prot-spam-interval').value) || 5;
    protState.spamMuteDuration = Number(document.getElementById('prot-spam-mutedur').value) || 15;

    const res = await apiPost('/api/protection/config', protState);
    if (res && res.success) {
        showToast('✅ تم حفظ إعدادات الحماية بنجاح!', 'success');
    } else {
        showToast(res?.error || 'فشل حفظ إعدادات الحماية', 'error');
    }
});

// ─────────────────────────────────────────────────────────────
// 8. Voice & Queue (Multi-Room Support)
// ─────────────────────────────────────────────────────────────
let voiceState = {};
async function loadVoice() {
    const res = await apiGet('/api/voice/config');
    if (!res || !res.success) return;

    voiceState = res.config || {};

    renderSearchableSelect({
        container: document.getElementById('voice-waiting-vc-container'),
        items: CHANNELS.filter(c => c.isVoice),
        placeholder: '-- اختر روم انتظار الدعم الصوتي --',
        selectedValue: voiceState.waitingVcId,
        iconClass: 'fa-volume-high',
        onSelect: (id) => { voiceState.waitingVcId = id; }
    });

    renderSearchableSelect({
        container: document.getElementById('voice-panel-ch-container'),
        items: CHANNELS.filter(c => c.isText),
        placeholder: '-- اختر روم لوحة الصوت --',
        selectedValue: voiceState.panelChannelId,
        iconClass: 'fa-hashtag',
        onSelect: (id) => { voiceState.panelChannelId = id; }
    });

    renderSearchableSelect({
        container: document.getElementById('voice-log-ch-container'),
        items: CHANNELS.filter(c => c.isText),
        placeholder: '-- اختر روم لوق الصوت --',
        selectedValue: voiceState.logChannelId,
        iconClass: 'fa-hashtag',
        onSelect: (id) => { voiceState.logChannelId = id; }
    });

    renderSearchableSelect({
        container: document.getElementById('voice-callup-role-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة المستدعين للإدارة --',
        selectedValue: voiceState.callupRoleId,
        iconClass: 'fa-shield',
        onSelect: (id) => { voiceState.callupRoleId = id; }
    });

    renderSearchableSelect({
        container: document.getElementById('voice-presence-log-container'),
        items: CHANNELS.filter(c => c.isText),
        placeholder: '-- اختر روم لوق التواجد --',
        selectedValue: voiceState.presenceLogChannelId,
        iconClass: 'fa-hashtag',
        onSelect: (id) => { voiceState.presenceLogChannelId = id; }
    });

    // Support Rooms multi-select
    let suppRoomPick = '';
    renderSearchableSelect({
        container: document.getElementById('voice-add-support-room-select'),
        items: CHANNELS.filter(c => c.isVoice),
        placeholder: '-- اختر روم صوتي لإضافته --',
        selectedValue: '',
        iconClass: 'fa-volume-high',
        onSelect: (id) => { suppRoomPick = id; }
    });

    const renderSupportRoomBadges = () => {
        const badgesContainer = document.getElementById('voice-support-rooms-badges');
        const countBadge = document.getElementById('voice-support-rooms-count');
        if (!badgesContainer) return;
        badgesContainer.innerHTML = '';
        const list = voiceState.supportRooms || [];
        if (countBadge) countBadge.textContent = `${list.length} رومات`;

        if (list.length === 0) {
            badgesContainer.innerHTML = '<span class="text-xs text-slate-400 font-bold p-1">لا توجد رومات دعم صوتي محددة</span>';
            return;
        }

        list.forEach(id => {
            const ch = CHANNELS.find(c => String(c.id) === String(id));
            const name = ch ? ch.name : `Voice: ${id}`;
            const badge = document.createElement('div');
            badge.className = 'px-3 py-1.5 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-200 text-xs font-bold flex items-center gap-2 shadow-sm';
            badge.innerHTML = `<i class="fa-solid fa-volume-high text-xs text-sky-400"></i><span class="truncate max-w-[140px]">${name}</span><i class="fa-solid fa-xmark cursor-pointer text-slate-400 hover:text-rose-400"></i>`;
            badge.querySelector('.fa-xmark').onclick = () => {
                voiceState.supportRooms = list.filter(x => x !== id);
                renderSupportRoomBadges();
            };
            badgesContainer.appendChild(badge);
        });
    };
    renderSupportRoomBadges();

    document.getElementById('voice-add-support-room-btn').onclick = () => {
        if (!suppRoomPick) return;
        if (!voiceState.supportRooms) voiceState.supportRooms = [];
        if (!voiceState.supportRooms.includes(suppRoomPick)) {
            voiceState.supportRooms.push(suppRoomPick);
            renderSupportRoomBadges();
        }
    };

    // Callup Rooms multi-select
    let callupRoomPick = '';
    renderSearchableSelect({
        container: document.getElementById('voice-add-callup-room-select'),
        items: CHANNELS.filter(c => c.isVoice),
        placeholder: '-- اختر روم نداء لإضافته --',
        selectedValue: '',
        iconClass: 'fa-volume-high',
        onSelect: (id) => { callupRoomPick = id; }
    });

    const renderCallupRoomBadges = () => {
        const badgesContainer = document.getElementById('voice-callup-rooms-badges');
        const countBadge = document.getElementById('voice-callup-rooms-count');
        if (!badgesContainer) return;
        badgesContainer.innerHTML = '';
        const list = voiceState.callupRooms || [];
        if (countBadge) countBadge.textContent = `${list.length} رومات`;

        if (list.length === 0) {
            badgesContainer.innerHTML = '<span class="text-xs text-slate-400 font-bold p-1">لا توجد رومات نداء محددة</span>';
            return;
        }

        list.forEach(id => {
            const ch = CHANNELS.find(c => String(c.id) === String(id));
            const name = ch ? ch.name : `Voice: ${id}`;
            const badge = document.createElement('div');
            badge.className = 'px-3 py-1.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-200 text-xs font-bold flex items-center gap-2 shadow-sm';
            badge.innerHTML = `<i class="fa-solid fa-volume-high text-xs text-indigo-400"></i><span class="truncate max-w-[140px]">${name}</span><i class="fa-solid fa-xmark cursor-pointer text-slate-400 hover:text-rose-400"></i>`;
            badge.querySelector('.fa-xmark').onclick = () => {
                voiceState.callupRooms = list.filter(x => x !== id);
                renderCallupRoomBadges();
            };
            badgesContainer.appendChild(badge);
        });
    };
    renderCallupRoomBadges();

    document.getElementById('voice-add-callup-room-btn').onclick = () => {
        if (!callupRoomPick) return;
        if (!voiceState.callupRooms) voiceState.callupRooms = [];
        if (!voiceState.callupRooms.includes(callupRoomPick)) {
            voiceState.callupRooms.push(callupRoomPick);
            renderCallupRoomBadges();
        }
    };
}

document.getElementById('save-voice-btn')?.addEventListener('click', async () => {
    const res = await apiPost('/api/voice/config', voiceState);
    if (res && res.success) {
        showToast('✅ تم حفظ إعدادات الصوت بنجاح!', 'success');
    } else {
        showToast(res?.error || 'فشل حفظ إعدادات الصوت', 'error');
    }
});

// ─────────────────────────────────────────────────────────────
// 9. Onboarding & Welcome
// ─────────────────────────────────────────────────────────────
let welcomeState = {};
async function loadOnboarding() {
    const res = await apiGet('/api/welcome/config');
    if (!res || !res.success) return;

    welcomeState = res.config || {};

    document.getElementById('welcome-message-text').value = welcomeState.messageText || '';
    document.getElementById('welcome-enable-image').checked = welcomeState.enableImage ?? true;
    document.getElementById('welcome-enable-dm').checked = welcomeState.enableDm ?? true;

    renderSearchableSelect({
        container: document.getElementById('welcome-channel-container'),
        items: CHANNELS.filter(c => c.isText),
        placeholder: '-- اختر روم الترحيب --',
        selectedValue: welcomeState.welcomeChannelId,
        iconClass: 'fa-hashtag',
        onSelect: (id) => { welcomeState.welcomeChannelId = id; }
    });

    renderSearchableSelect({
        container: document.getElementById('welcome-autorole-container'),
        items: ROLES,
        placeholder: '-- اختر الرتبة التلقائية --',
        selectedValue: welcomeState.autoRoleId,
        iconClass: 'fa-shield',
        onSelect: (id) => { welcomeState.autoRoleId = id; }
    });

    renderSearchableSelect({
        container: document.getElementById('app-channel-container'),
        items: CHANNELS.filter(c => c.isText),
        placeholder: '-- اختر روم نشر نموذج التقديم --',
        selectedValue: 'YOUR_DISCORD_ID',
        iconClass: 'fa-hashtag'
    });

    renderSearchableSelect({
        container: document.getElementById('app-review-channel-container'),
        items: CHANNELS.filter(c => c.isText),
        placeholder: '-- اختر روم مراجعة الطلبات للإدارة --',
        selectedValue: 'YOUR_DISCORD_ID',
        iconClass: 'fa-hashtag'
    });
}

document.getElementById('save-onboarding-btn')?.addEventListener('click', async () => {
    welcomeState.messageText = document.getElementById('welcome-message-text').value.trim();
    welcomeState.enableImage = document.getElementById('welcome-enable-image').checked;
    welcomeState.enableDm = document.getElementById('welcome-enable-dm').checked;

    const res = await apiPost('/api/welcome/config', welcomeState);
    if (res && res.success) {
        showToast('✅ تم حفظ إعدادات الترحيب والتقديمات بنجاح!', 'success');
    } else {
        showToast(res?.error || 'فشل حفظ الإعدادات', 'error');
    }
});

// ─────────────────────────────────────────────────────────────
// 10. Rules & Moderation
// ─────────────────────────────────────────────────────────────
let rulesState = {};
async function loadRules() {
    const res = await apiGet('/api/rules/config');
    if (!res || !res.success) return;

    rulesState = res.config || {};
    document.getElementById('rules-embed-title').value = rulesState.rulesTitle || '';
    document.getElementById('rules-embed-desc').value = rulesState.rulesDesc || '';

    renderSearchableSelect({
        container: document.getElementById('rules-channel-container'),
        items: CHANNELS.filter(c => c.isText),
        placeholder: '-- اختر روم نشر القوانين --',
        selectedValue: rulesState.rulesChannelId,
        iconClass: 'fa-hashtag',
        onSelect: (id) => { rulesState.rulesChannelId = id; }
    });

    renderSearchableSelect({
        container: document.getElementById('announcements-channel-container'),
        items: CHANNELS.filter(c => c.isText),
        placeholder: '-- اختر روم الإعلانات --',
        selectedValue: rulesState.announcementsChannelId,
        iconClass: 'fa-hashtag',
        onSelect: (id) => { rulesState.announcementsChannelId = id; }
    });

    renderSearchableSelect({
        container: document.getElementById('ban-log-channel-container'),
        items: CHANNELS.filter(c => c.isText),
        placeholder: '-- اختر روم لوق الباند --',
        selectedValue: rulesState.banLogChannelId,
        iconClass: 'fa-hashtag',
        onSelect: (id) => { rulesState.banLogChannelId = id; }
    });

    renderSearchableSelect({
        container: document.getElementById('ban-role-container'),
        items: ROLES,
        placeholder: '-- اختر رتبة الباند --',
        selectedValue: rulesState.banRoleId,
        iconClass: 'fa-shield',
        onSelect: (id) => { rulesState.banRoleId = id; }
    });
}

document.getElementById('save-rules-btn')?.addEventListener('click', async () => {
    rulesState.rulesTitle = document.getElementById('rules-embed-title').value.trim();
    rulesState.rulesDesc = document.getElementById('rules-embed-desc').value.trim();

    const res = await apiPost('/api/rules/config', rulesState);
    if (res && res.success) {
        showToast('✅ تم حفظ إعدادات اللوائح والقوانين بنجاح!', 'success');
    } else {
        showToast(res?.error || 'فشل حفظ الإعدادات', 'error');
    }
});

// ─────────────────────────────────────────────────────────────
// 11. Deploy & Audit Logs
// ─────────────────────────────────────────────────────────────
document.getElementById('deploy-tickets-panel-btn')?.addEventListener('click', async () => {
    showConfirm('نشر لوحة التذاكر', 'هل ترغب بإرسال ونشر لوحة التذاكر التفاعلية في الديسكورد؟', async () => {
        const res = await apiPost('/api/panels/deploy', { panelType: 'tickets' });
        showToast(res?.message || '✅ تم إرسال طلب نشر لوحة التذاكر', 'success');
    });
});

document.getElementById('deploy-app-panel-btn')?.addEventListener('click', async () => {
    showConfirm('نشر لوحة التقديمات', 'هل ترغب بإرسال ونشر لوحة التقديمات الإدارية في الديسكورد؟', async () => {
        const res = await apiPost('/api/panels/deploy', { panelType: 'applications' });
        showToast(res?.message || '✅ تم إرسال طلب نشر لوحة التقديمات', 'success');
    });
});

async function loadAuditLogs() {
    const data = await apiGet('/api/audit/logs');
    if (!data || !data.success) return;

    const tbody = document.getElementById('audit-log-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    const logs = data.logs || [];
    if (logs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="p-6 text-center text-slate-400 font-sans text-base">لا توجد عمليات مسجلة في سجل التدقيق المحلي بعد</td></tr>';
        return;
    }

    logs.forEach(l => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-white/5';
        const dateStr = new Date(l.timestamp).toLocaleTimeString('ar-SA');
        tr.innerHTML = `
            <td class="p-4 text-slate-400 font-mono text-sm">${dateStr}</td>
            <td class="p-4 text-white font-bold text-sm">${l.actor || 'Admin'}</td>
            <td class="p-4 text-amber-300 font-sans text-sm font-bold">${l.section}</td>
            <td class="p-4 text-emerald-400 font-black text-sm">${l.action}</td>
            <td class="p-4 text-slate-300 font-mono text-xs truncate max-w-xs">${JSON.stringify(l.details || {})}</td>
        `;
        tbody.appendChild(tr);
    });
}

document.getElementById('reset-all-overrides-btn')?.addEventListener('click', () => {
    showConfirm('إعادة ضبط كافة التجاوزات', '⚠️ هذا الإجراء سيقوم بحذف كافة التعديلات والتجاوزات والعودة إلى الإعدادات الافتراضية للكود 100%. هل أنت متأكد؟', async () => {
        const res = await apiPost('/api/reset-all-overrides');
        if (res && res.success) {
            showToast('🔄 تم مسح كافة التجاوزات والعودة لإعدادات الكود الأصلية!', 'success');
            syncAllData();
        }
    });
});

// ─────────────────────────────────────────────────────────────
// 🔄 Master App Initialization
// ─────────────────────────────────────────────────────────────
async function syncAllData() {
    await Promise.all([
        loadOverview(),
        (async () => {
            const ch = await apiGet('/api/channels');
            if (ch?.success) CHANNELS = ch.channels || [];
        })(),
        (async () => {
            const rl = await apiGet('/api/roles');
            if (rl?.success) ROLES = rl.roles || [];
        })()
    ]);

    await Promise.all([
        loadRanks(),
        loadStaff(),
        loadMembers(),
        loadLogs(),
        loadPermissions(),
        loadSystems(),
        loadTickets(),
        loadProtection(),
        loadVoice(),
        loadOnboarding(),
        loadRules(),
        loadAuditLogs()
    ]);
}

document.getElementById('refresh-global-btn')?.addEventListener('click', async () => {
    showToast('جاري تحديث كافة البيانات من السيرفر...', 'info');
    await syncAllData();
    showToast('✅ تم تحديث البيانات بنجاح', 'success');
});

document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const errEl = document.getElementById('login-error');

    errEl.classList.add('hidden');

    const res = await apiPost('/api/auth/login', { username, password });
    if (res && res.success) {
        document.getElementById('login-modal').classList.add('hidden');
        document.getElementById('app-wrapper').classList.remove('hidden');
        document.getElementById('user-display-name').textContent = username || 'المشرف العام';
        showToast('تم تسجيل الدخول بنجاح', 'success');
        syncAllData();
    } else {
        errEl.textContent = res?.error || 'فشل تسجيل الدخول';
        errEl.classList.remove('hidden');
    }
});

document.getElementById('logout-btn')?.addEventListener('click', async () => {
    await apiPost('/api/auth/logout');
    location.reload();
});

window.addEventListener('DOMContentLoaded', async () => {
    const status = await apiGet('/api/auth/status');
    if (status && status.authenticated) {
        document.getElementById('login-modal').classList.add('hidden');
        document.getElementById('app-wrapper').classList.remove('hidden');
        if (status.user?.username) {
            document.getElementById('user-display-name').textContent = status.user.username;
        }
        syncAllData();
    } else {
        document.getElementById('login-modal').classList.remove('hidden');
        document.getElementById('app-wrapper').classList.add('hidden');
    }
});
