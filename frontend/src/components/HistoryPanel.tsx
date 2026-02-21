import type { HistoryItem } from '../types';
import './HistoryPanel.css';

interface HistoryPanelProps {
    isOpen: boolean;
    onClose: () => void;
    history: HistoryItem[];
    onSelect: (item: HistoryItem) => void;
    onDelete: (id: string) => void;
    onClear: () => void;
}

export function HistoryPanel({
    isOpen,
    onClose,
    history,
    onSelect,
    onDelete,
    onClear,
}: HistoryPanelProps) {
    if (!isOpen) return null;

    const formatTime = (timestamp: number) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
        } else if (diffDays === 1) {
            return '昨天';
        } else if (diffDays < 7) {
            return `${diffDays}天前`;
        } else {
            return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
        }
    };

    return (
        <div className="history-overlay" onClick={onClose}>
            <div className="history-panel" onClick={(e) => e.stopPropagation()}>
                <div className="history-header">
                    <h3>历史记录</h3>
                    <button className="close-btn" onClick={onClose}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                <div className="history-list">
                    {history.length === 0 ? (
                        <div className="empty-state">
                            <p>暂无历史记录</p>
                        </div>
                    ) : (
                        history.map((item, index) => (
                            <div
                                key={item.id}
                                className="history-item"
                                style={{ animationDelay: `${index * 0.03}s` }}
                                onClick={() => onSelect(item)}
                            >
                                <div className="item-content">
                                    <span className="item-address">{item.originalAddress}</span>
                                    <span className="item-time">{formatTime(item.createdAt)}</span>
                                </div>
                                <button
                                    className="delete-btn"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(item.id);
                                    }}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <line x1="18" y1="6" x2="6" y2="18" />
                                        <line x1="6" y1="6" x2="18" y2="18" />
                                    </svg>
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {history.length > 0 && (
                    <div className="history-footer">
                        <button className="clear-btn" onClick={onClear}>
                            清空全部
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
