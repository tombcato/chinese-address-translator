import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import './PrivacyPolicyModal.css';

interface PrivacyPolicyModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAccept?: () => void;
}

export function PrivacyPolicyModal({ isOpen, onClose, onAccept }: PrivacyPolicyModalProps) {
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

    return createPortal(
        <div className="privacy-modal-overlay" onClick={onClose}>
            <div className="privacy-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="privacy-modal-header">
                    <h2>用户隐私协议</h2>
                    <button className="privacy-modal-close" onClick={onClose}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 6 6 18M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                <div className="privacy-modal-body">
                    <p>欢迎使用地址翻译助手（以下简称“本服务”）。在使用本服务前，请您务必仔细阅读并透彻理解本隐私协议。如果您勾选同意并使用本服务，即表示您已充分理解并同意本协议的全部内容。</p>

                    <h3>1. 我们收集的信息</h3>
                    <p>当您使用本服务时，我们会收集您在输入框中填写的<strong>地址文本信息</strong>以及您使用“获取当前位置”功能时授权分享的<strong>地理位置信息（经纬度）</strong>。此外，系统可能会自动记录您的网络请求信息（如 IP 地址、浏览器类型等）以用于基本的安全控制和反滥用（如 API 限流）机制。</p>

                    <h3>2. 我们如何使用您的信息</h3>
                    <p>我们收集的地址和位置信息<strong>仅用于为您提供翻译、结构化解析及地图定位服务</strong>。为了完成高质量的翻译和解析，您的输入数据将不可避免地被安全地传输给以下第三方服务提供商：</p>
                    <ul>
                        <li><strong>大型语言模型（LLM）提供商：</strong> 用于将您的中文地址翻译并拆分为标准英文格式。</li>
                        <li><strong>地图服务提供商（如高德地图）：</strong> 用于进行地址的经纬度解析或逆地址解析展示。</li>
                    </ul>
                    <p>除上述提供基础公共服务的供应商外，我们承诺<strong>绝不会向任何第三方出售、交换或用于其他商业营销目的</strong>非法提供您的敏感数据。</p>

                    <h3>3. 数据存储与保留</h3>
                    <p>我们的历史记录功能主要依赖于您的浏览器本地存储（Local Storage），您可以随时在工具面板中自行清理上述历史数据。服务器端可能会采用脱敏的哈希缓存机制（仅缓存地址字符串及其对应的翻译结果）以便提高相同的地址解析速度，且不会与您的个人身份相关联。</p>

                    <h3>4. 用户权利</h3>
                    <p>您拥有自主选择是否输入包含个人隐私或他人敏感信息（如家庭具体门牌号）的权利。对于高度敏感的私人住宅地址，建议您可在输入时做适度省略或在获得翻译结果后再自行拼接门牌号。同时您可以随时通过系统提供的清空功能删除本地历史记录。</p>

                    <h3>5. 协议的更新</h3>
                    <p>我们保留在必要时更新本隐私协议的权利。修改后的协议将直接反映在本页面及相关服务入口。如果您在协议更新后继承使用本服务，即视为您接受上述修改内容。</p>
                </div>
                <div className="privacy-modal-footer">
                    <button className="privacy-modal-accept" onClick={() => {
                        if (onAccept) onAccept();
                        onClose();
                    }}>同意</button>
                </div>
            </div>
        </div>,
        document.body
    );
}
