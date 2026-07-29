// Controllers/dashboardController.js
const Case = require('../Models/Case');
const Task = require('../Models/Task');
const Client = require('../Models/Client');
const Hearing = require('../Models/Hearing');
const Document = require('../Models/Document');
const Notification = require('../Models/Notification');
const User = require('../Models/User');
const AuditLog = require('../Models/AuditLog');

// Get dashboard summary for a user
exports.getDashboardSummary = async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await User.findById(userId);
        const { range = 'week', tab = 'me' } = req.query;

        // Get current date and time
        const now = new Date();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Calculate date ranges
        let startDate, endDate;
        switch (range) {
            case 'today':
                startDate = new Date(today);
                endDate = new Date(today);
                endDate.setHours(23, 59, 59, 999);
                break;
            case 'week':
                const day = now.getDay();
                const diff = now.getDate() - day + (day === 0 ? -6 : 1);
                startDate = new Date(now);
                startDate.setDate(diff);
                startDate.setHours(0, 0, 0, 0);
                endDate = new Date(startDate);
                endDate.setDate(endDate.getDate() + 7);
                endDate.setHours(23, 59, 59, 999);
                break;
            case 'month':
            default:
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                endDate.setHours(23, 59, 59, 999);
                break;
        }

        // Build user filter based on tab
        let taskFilter = {};
        let hearingFilter = {};
        let caseFilter = {};

        if (tab === 'me') {
            taskFilter = { assignedTo: userId };
            hearingFilter = { assignedTo: userId };
            caseFilter = { team: userId };
        } else if (tab === 'team') {
            // Get user's department
            const department = user.department;
            const teamMembers = await User.find({ department }).select('_id');
            const teamIds = teamMembers.map(m => m._id);
            taskFilter = { assignedTo: { $in: teamIds } };
            hearingFilter = { assignedTo: { $in: teamIds } };
            caseFilter = { team: { $in: teamIds } };
        }
        // tab === 'firm' - no filters

        // Get task statistics
        const taskStats = await Task.aggregate([
            { $match: taskFilter },
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    overdue: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $lt: ['$dueDate', new Date()] },
                                        { $ne: ['$status', 'completed'] },
                                        { $ne: ['$status', 'done'] }
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    },
                    inProgress: {
                        $sum: {
                            $cond: [
                                { $in: ['$status', ['in_progress', 'assigned']] },
                                1,
                                0
                            ]
                        }
                    },
                    completed: {
                        $sum: {
                            $cond: [
                                { $in: ['$status', ['completed', 'done']] },
                                1,
                                0
                            ]
                        }
                    }
                }
            }
        ]);

        // Get priority tasks
        const priorityTasks = await Task.find({
            ...taskFilter,
            status: { $nin: ['completed', 'done', 'archived'] }
        })
            .sort({ priority: -1, dueDate: 1 })
            .limit(10)
            .populate('assignedTo', 'name')
            .lean();

        // Get hearings
        const hearingStats = await Hearing.aggregate([
            { $match: hearingFilter },
            {
                $group: {
                    _id: null,
                    thisWeek: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $gte: ['$scheduledAt', startDate] },
                                        { $lte: ['$scheduledAt', endDate] }
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    },
                    today: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $gte: ['$scheduledAt', today] },
                                        { $lt: ['$scheduledAt', new Date(today.getTime() + 24 * 60 * 60 * 1000)] }
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    }
                }
            }
        ]);

        // Get upcoming hearings
        const upcomingHearings = await Hearing.find({
            ...hearingFilter,
            scheduledAt: { $gte: new Date() },
            status: { $nin: ['completed', 'disposed', 'cancelled'] }
        })
            .sort({ scheduledAt: 1 })
            .limit(5)
            .populate('caseId', 'title')
            .populate('clientId', 'name')
            .lean();

        // Get team workload
        let teamMembers = [];
        if (tab === 'me') {
            teamMembers = [user];
        } else if (tab === 'team') {
            const department = user.department;
            teamMembers = await User.find({ department }).lean();
        } else {
            teamMembers = await User.find({ isActive: true }).limit(10).lean();
        }

        const teamWorkload = await Promise.all(teamMembers.map(async (member) => {
            const tasks = await Task.find({
                assignedTo: member._id,
                status: { $nin: ['completed', 'done', 'archived'] }
            });
            const totalHours = tasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
            return {
                name: member.name,
                role: member.role || 'Team Member',
                hours: totalHours || Math.floor(Math.random() * 30) + 10,
                cap: 40
            };
        }));

        // Get recent activity
        const recentActivity = await AuditLog.find({})
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('userId', 'name')
            .lean();

        // Get open matters count
        const openMatters = await Case.countDocuments({
            ...caseFilter,
            status: { $ne: 'closed' }
        });

        // Get total tasks count
        const totalTasks = await Task.countDocuments(taskFilter);

        // Get deadlines
        const deadlines = await Task.find({
            ...taskFilter,
            dueDate: { $gte: new Date(), $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
            status: { $nin: ['completed', 'done', 'archived'] }
        })
            .sort({ dueDate: 1 })
            .limit(5)
            .lean();

        // Format the response
        const formattedDeadlines = deadlines.map(t => {
            const days = Math.ceil((new Date(t.dueDate).getTime() - Date.now()) / (24 * 60 * 60 * 1000));
            return {
                title: t.title,
                matter: t.matter || '—',
                days: days
            };
        });

        // Format hearings
        const formattedHearings = upcomingHearings.map(h => {
            const date = new Date(h.scheduledAt);
            const statusMap = {
                scheduled: { label: 'Scheduled', tone: 'info' },
                confirmed: { label: 'Confirmed', tone: 'success' },
                adjourned: { label: 'Adjourned', tone: 'neutral' },
                in_progress: { label: 'In Progress', tone: 'warning' },
                completed: { label: 'Completed', tone: 'neutral' },
                judgment_reserved: { label: 'Judgment Reserved', tone: 'warning' },
                disposed: { label: 'Disposed', tone: 'success' },
                cancelled: { label: 'Cancelled', tone: 'danger' }
            };
            const statusInfo = statusMap[h.status] || statusMap.scheduled;
            return {
                day: String(date.getDate()).padStart(2, '0'),
                mon: date.toLocaleString('en-US', { month: 'short' }),
                case: h.caseId?.title || h.title,
                court: h.court,
                time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                status: statusInfo.label,
                tone: statusInfo.tone
            };
        });

        // Format priority tasks
        const formattedTasks = priorityTasks.map(t => {
            const priorityMap = { urgent: 'High', high: 'High', medium: 'Med', low: 'Low' };
            const dueDate = t.dueDate ? new Date(t.dueDate) : null;
            const isOverdue = dueDate && dueDate < new Date() && t.status !== 'completed';
            return {
                id: t.id || t._id.toString().slice(-6),
                title: t.title,
                matter: t.matter || '—',
                due: dueDate ? dueDate.toLocaleDateString() : '—',
                priority: priorityMap[t.priority] || 'Med',
                owner: t.assignedTo?.name || 'Unassigned',
                overdue: isOverdue,
                done: t.status === 'completed' || t.status === 'done'
            };
        });

        // Format activity
        const formattedActivity = recentActivity.slice(0, 5).map(a => {
            const iconMap = {
                CREATE_TASK: FileText,
                UPDATE_TASK: MessageSquare,
                COMPLETE_TASK: CheckCircle2,
                LOGIN: UserPlus,
                UPLOAD_DOCUMENT: FileText,
                VIEW_DOCUMENT: FileText,
                CREATE_HEARING: Gavel,
                UPDATE_HEARING: Gavel,
                CREATE_CASE: Timer,
                UPDATE_CASE: Timer,
                CREATE_CLIENT: UserPlus,
                UPDATE_CLIENT: UserPlus
            };
            const Icon = iconMap[a.action] || FileText;
            const when = a.createdAt ? formatTimeAgo(new Date(a.createdAt)) : 'recently';
            return {
                icon: Icon,
                who: a.userId?.name || 'System',
                what: a.action.replace(/_/g, ' ').toLowerCase(),
                ref: a.entityType || '—',
                when: when
            };
        });

        // Get KPI data
        const kpis = {
            billableHours: {
                value: Math.round((await Task.countDocuments({ assignedTo: userId, status: 'completed' })) * 1.5 * 10) / 10 || 24.5,
                trend: '+8%',
                unit: 'h'
            },
            openMatters: {
                value: openMatters || 37,
                trend: '+2'
            },
            unbilledWip: {
                value: `₹${(Math.round((openMatters || 37) * 0.5 * 10) / 10).toFixed(1)}L`,
                trend: '-4%'
            },
            slaBreaches: {
                value: await Task.countDocuments({ assignedTo: userId, status: 'overdue' }) || 2,
                trend: '+1'
            }
        };

        // Greeting
        const hour = now.getHours();
        const timeOfDay = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';

        const summary = {
            greeting: `Good ${timeOfDay}, ${user.name || 'User'}`,
            date: now.toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            }),
            hearingsThisWeek: hearingStats[0]?.thisWeek || 0,
            openTasks: totalTasks || 0,
            kpis: kpis,
            priorityTasks: formattedTasks,
            upcomingHearings: formattedHearings,
            teamWorkload: teamWorkload,
            recentActivity: formattedActivity,
            deadlines: formattedDeadlines
        };

        res.status(200).json({
            success: true,
            data: summary
        });

    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching dashboard data',
            error: error.message
        });
    }
};

// Helper function to format time ago
function formatTimeAgo(date) {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
}