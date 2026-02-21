import { useEffect } from 'react';
import './InfoModal.css';

interface InfoModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function InfoModal({ isOpen, onClose }: InfoModalProps) {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="info-modal-overlay" onClick={onClose}>
            <div className="info-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="info-modal-header">
                    <h2>关于与帮助</h2>
                    <button className="info-modal-close" onClick={onClose} title="关闭">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 6 6 18M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                <div className="info-modal-body">
                    <div className="info-item">
                        <span className="info-label">当前版本：</span>
                        <span className="info-value">v1.0.0</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">开发者邮箱：</span>
                        <a href="mailto:tombcato@gmail.com" className="info-value link">tombcato@gmail.com</a>
                    </div>
                    <div className="info-item">
                        <span className="info-label">核心引擎：</span>
                        <span className="info-value">
                            <a href="https://docs.bigmodel.cn/cn/guide/models/free/glm-4.7-flash" target="_blank" rel="noopener noreferrer" className="info-value link">
                                智谱/GLM-4.7-Flash (免费, 速率有限并发为1)
                            </a>
                        </span>
                    </div>

                    <div className="info-divider"></div>

                    <h3>💡 功能与规则</h3>
                    <ul className="rules-list">
                        <li><strong>智能理解：</strong> 结合启发式规则与LLM，自动纠错与补全省市区划。</li>
                        <li><strong>定位与地理信息：</strong> 基于 <a href="https://lbs.amap.com/" target="_blank" rel="noopener noreferrer" className="info-value link">高德地图</a>。每日免费调用次数有限。</li>
                        <li><strong>随机地址生成：</strong> 随机生成中国地址，基于 <a href="https://china-addr.wxlnk.com/" target="_blank" rel="noopener noreferrer" className="info-value link">地址随机生成器</a>和 <a href="https://github.com/moonrailgun/chinese-address-generator" target="_blank" rel="noopener noreferrer" className="info-value link">chinese-address-generator</a>。</li>
                        <li><strong>邮编获取：</strong> 根据省市区县获取邮编，基于 <a href="https://github.com/tombcato/china-zipcode-data" target="_blank" rel="noopener noreferrer" className="info-value link">china-zipcode-data</a>。</li>
                        <li><strong>拼音首字母大写：</strong> 专有名词采用拼音连写且首字母大写（例：大望路 → Dawanglu）。</li>
                        <li><strong>行政区划规范翻译：</strong> 省 (Province)、市 (City)、县 (County)、区 (District)。</li>
                        <li><strong>农村地址支持：</strong> 乡/镇 (Township)、村 (Village)、组/队 (Group)。</li>
                        <li><strong>国际标准格式：</strong> 严格遵循英文习惯，地址结构由小到大排列（从房间/单元 → 街道 → 区县市 → 国家）。</li>
                        <li><strong>实体细节翻译：</strong> "addressLine1": "外部详细地址从小到大最大为区县（元素例如：POI，街道与门牌, 行政区划）"； "addressLine2": "内部详细地址从小到大（元素例如：公司，房号,楼层,单元,楼栋等）"</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
