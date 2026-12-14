# Icon migration map

Apps import icons from `@pasipoti/ui` (`import { Search, X, Icon } from '@pasipoti/ui'`), never from `lucide-react`.
Names that could clash with components are exported with an `Icon` suffix: `CalendarIcon`, `MenuIcon`, `ImageIcon`, `TagIcon`, `TypeIcon`, `SquareIcon`, `CircleIcon`.
Need an icon that is not in `iconNames`? Add it to `src/icons/icons.ts` (do not import lucide-react in apps).

## ICON_MAP: @mui/icons-material and react-icons to lucide

| MUI (`@mui/icons-material`) | react-icons | lucide |
|---|---|---|
| Add, AddCircle | FiPlus, FaPlus | Plus |
| Close, Clear | FiX, IoClose | X |
| Delete, DeleteOutline | FiTrash2, FaTrash | Trash2 |
| Edit, EditOutlined | FiEdit2, FaPen | Pencil |
| Search | FiSearch, FaSearch | Search |
| Check, Done | FiCheck, FaCheck | Check |
| CheckCircle | FiCheckCircle, FaCheckCircle | CheckCircle2 |
| Cancel, HighlightOff | FiXCircle | XCircle |
| ErrorOutline, Error | FiAlertCircle | AlertCircle |
| Warning, WarningAmber | FiAlertTriangle, FaExclamationTriangle | AlertTriangle |
| Info, InfoOutlined | FiInfo, FaInfoCircle | Info |
| HelpOutline | FiHelpCircle | HelpCircle |
| KeyboardArrowDown, ExpandMore | FiChevronDown | ChevronDown |
| KeyboardArrowUp, ExpandLess | FiChevronUp | ChevronUp |
| ChevronRight, NavigateNext | FiChevronRight | ChevronRight |
| ChevronLeft, NavigateBefore | FiChevronLeft | ChevronLeft |
| ArrowBack | FiArrowLeft | ArrowLeft |
| ArrowForward | FiArrowRight | ArrowRight |
| ArrowUpward / ArrowDownward | FiArrowUp / FiArrowDown | ArrowUp / ArrowDown |
| Menu | FiMenu | MenuIcon |
| Settings | FiSettings | Settings |
| Home | FiHome | Home |
| Person, PersonOutline | FiUser | User |
| People, Group | FiUsers | Users |
| PersonAdd | FiUserPlus | UserPlus |
| Email, MailOutline | FiMail | Mail |
| Phone, Call | FiPhone | Phone |
| Lock | FiLock | Lock |
| Visibility | FiEye | Eye |
| Download, FileDownload | FiDownload | Download |
| Upload, FileUpload, CloudUpload | FiUpload | Upload |
| ContentCopy | FiCopy | Copy |
| Refresh | FiRefreshCw | RefreshCw |
| Send | FiSend | Send |
| Save | FiSave | Save |
| AttachFile | FiPaperclip | Paperclip |
| OpenInNew | FiExternalLink | ExternalLink |
| Schedule, AccessTime | FiClock | Clock |
| CalendarToday, Event | FiCalendar | CalendarIcon |
| Notifications | FiBell | Bell |
| Star, StarBorder | FiStar | Star |
| Favorite | FiHeart | Heart |
| LocationOn | FiMapPin | MapPin |
| Language, Public | FiGlobe | Globe |
| CreditCard | FiCreditCard | CreditCard |
| AccountBalanceWallet | FiBriefcase (closest) | Wallet |
| Description, Article | FiFileText | FileText |
| School | FaGraduationCap | GraduationCap |
| MenuBook | FiBookOpen | BookOpen |
| EmojiEvents | FaTrophy | Trophy |
| VideoCall, Videocam | FiVideo | Video |
| Image | FiImage | ImageIcon |
| FilterList | FiFilter | Filter |
| MoreVert / MoreHoriz | FiMoreVertical | not in the set yet: add `EllipsisVertical` / `Ellipsis` |
| Logout | FiLogOut | LogOut |
| Dashboard | FiGrid | LayoutDashboard |
| BarChart | FiBarChart2 | BarChart3 |
| TrendingUp | FiTrendingUp | TrendingUp |
| Undo | FiCornerUpLeft | Undo2 |
| Sync | FiRepeat | Repeat |
| Share | FiShare2 | Share2 |
| Link | FiLink | Link2 |

Rules: size with `<Icon as={X} size="sm|md|lg|xs" />` (12/16/20/24), never raw `className="w-4 h-4"` or a `strokeWidth` prop; colour with `text-icon` / `text-icon-subtle`; add `label` only when the icon stands alone without text.
