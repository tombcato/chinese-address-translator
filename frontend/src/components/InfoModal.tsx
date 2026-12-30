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
                            <a href="https://index-translate.bilibili.com/site/home.html" target="_blank" rel="noopener noreferrer" className="info-value link">
                                B站 Index-Translate 翻译模型 (开源, 免费接口)
                            </a>
                        </span>
                    </div>

                    <div className="info-divider"></div>

                    <h3>💡 功能与规则</h3>
                    <ul className="rules-list">
                        <li><strong>智能理解：</strong> 结合启发式规则与LLM，自动纠错与补全省市区划。</li>
                        <li><strong>主备降级：</strong> 主模型限流或异常时自动切换到备用模型（智谱 GLM 免费接口），并对 429 / 5xx 错误自动退避重试。</li>
                        <li><strong>翻译缓存：</strong> 服务端会缓存已翻译过的地址，相同地址再次查询时直接命中缓存，减少等待时间与模型额度消耗。</li>
                        <li><strong>定位与地理信息：</strong> 基于 <a href="https://lbs.amap.com/" target="_blank" rel="noopener noreferrer" className="info-value link">高德地图</a>。每日免费调用次数有限。</li>
                        <li><strong>随机地址生成：</strong> 随机生成中国地址，基于 <a href="https://china-addr.wxlnk.com/" target="_blank" rel="noopener noreferrer" className="info-value link">地址随机生成器</a>和 <a href="https://github.com/moonrailgun/chinese-address-generator" target="_blank" rel="noopener noreferrer" className="info-value link">chinese-address-generator</a>。</li>
                        <li><strong>邮编获取：</strong> 根据省市区县获取邮编，基于 <a href="https://github.com/tombcato/china-zipcode-data" target="_blank" rel="noopener noreferrer" className="info-value link">china-zipcode-data</a>。</li>
                        <li><strong>拼音首字母大写：</strong> 专有名词采用拼音连写且首字母大写（例：大望路 → Dawanglu）。</li>
                        <li><strong>行政区划规范翻译：</strong> 省 (Province)、市 (City)、县 (County)、区 (District)。</li>
                        <li><strong>农村地址支持：</strong> 乡/镇 (Township)、村 (Village)、组/队 (Group)。</li>
                        <li><strong>国际标准格式：</strong> 严格遵循英文习惯，地址结构由小到大排列（从房间/单元 → 街道 → 区县市 → 国家）。</li>
                        <li><strong>实体细节翻译：</strong> "addressLine1": "外部详细地址从小到大最大为区县（元素例如：POI，街道与门牌, 行政区划）"； "addressLine2": "内部详细地址从小到大（元素例如：公司，房号,楼层,单元,楼栋等）"</li>
                    </ul>

                    <div className="info-divider"></div>

                    <h3>⚠️ 免责声明</h3>
                    <ul className="rules-list">
                        <li><strong>仅供参考：</strong> 翻译结果、邮编与定位信息由 AI 模型及第三方地图服务自动生成，可能存在错误、遗漏或与实际不符，不构成任何官方或专业意见。</li>
                        <li><strong>使用前请自行核对：</strong> 用于国际邮寄、清关报关、签证、银行、学校等正式场景前，请务必以邮政、承运商或官方机构要求的格式和信息为准。</li>
                        <li><strong>责任限制：</strong> 因直接或间接使用本工具生成的结果而导致的退件、延误、额外费用或其他损失，本工具及开发者不承担责任。</li>
                        <li><strong>服务说明：</strong> 本项目为免费开源工具，按"现状"提供，不保证服务持续可用或结果绝对准确。如发现翻译有误，欢迎通过结果下方的"翻译不准？点击反馈"告知。</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
