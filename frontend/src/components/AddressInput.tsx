import { useRef, useState, useEffect } from 'react';
import { fabricateFullAddress, fetchRealisticAddress } from '../utils/address-generator';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';
import './AddressInput.css';

interface AddressInputProps {
    value: string;
    onChange: (value: string) => void;
    onTranslate: () => void;
    onLocate: () => void;
    onHistoryOpen: () => void;
    isTranslating: boolean;
    locateStatus: 'idle' | 'loading' | 'success' | 'error';
}

export function AddressInput({
    value,
    onChange,
    onTranslate,
    onLocate,
    onHistoryOpen,
    isTranslating,
    locateStatus,
}: AddressInputProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [isAgreed, setIsAgreed] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isGeneratingRandom, setIsGeneratingRandom] = useState(false);

    // Save agreement state to localStorage so users don't have to click it every time they refresh
    useEffect(() => {
        const agreed = localStorage.getItem('privacy_agreed');
        if (agreed === 'true') {
            setIsAgreed(true);
        }
    }, []);

    const handleAgreementChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const checked = e.target.checked;
        setIsAgreed(checked);
        localStorage.setItem('privacy_agreed', checked.toString());
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (value.trim() && !isTranslating && isAgreed) {
                onTranslate();
            }
        }
    };

    const handleRandomAddress = async () => {
        if (isGeneratingRandom) return;
        setIsGeneratingRandom(true);
        try {
            const address = await fetchRealisticAddress();
            onChange(address);
        } catch (error) {
            console.error('Failed to generate random address:', error);
            // 本地兜底已经在 fetchRealisticAddress 内部做过了，如果仍然抛错可以在此处做最后防护
            onChange(fabricateFullAddress());
        } finally {
            setIsGeneratingRandom(false);
        }
    };

    return (
        <div className="address-input">
            <div className="input-wrapper">
                <textarea
                    ref={textareaRef}
                    className="input-field"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="请输入详细的中文地址（例如：X市X区X街X小区X栋X单元X室)"
                    rows={4}
                    disabled={isTranslating}
                />
                <div className="input-actions-integrated">
                    <button
                        className="action-btn-integrated history-btn"
                        onClick={onHistoryOpen}
                        disabled={isTranslating}
                        title="历史记录"
                        type="button"
                    >
                        <svg width="20" height="20" viewBox="0 0 1024 1024" fill="currentColor">
                            <path d="M512 1024C229.248 1024 0 794.752 0 512S229.248 0 512 0s512 229.248 512 512-229.248 512-512 512z m42.666667-486.869333V298.538667C554.666667 275.328 535.552 256 512 256c-23.722667 0-42.666667 19.029333-42.666667 42.538667v256.256a41.984 41.984 0 0 0 12.202667 29.866666l121.258667 121.258667a42.368 42.368 0 0 0 60.032-0.298667 42.666667 42.666667 0 0 0 0.298666-60.032L554.666667 537.130667z" />
                        </svg>
                    </button>
                    <button
                        className={`action-btn-integrated random-btn ${isGeneratingRandom ? 'loading' : ''}`}
                        onClick={handleRandomAddress}
                        disabled={isTranslating || isGeneratingRandom}
                        title="随机生成地址"
                        type="button"
                    >
                        <svg width="20" height="20" viewBox="0 0 1024 1024" fill="currentColor">
                            <path d="M928.073 226.55a27.839 27.839 0 0 0 14.08-41.919 44.158 44.158 0 0 0-18.88-14.08q-111.994-48.957-223.99-95.995L523.294 0h-24l-15.999 7.04C368.42 55.357 254.185 103.035 139.951 152.633l-43.838 18.879a29.119 29.119 0 0 0-19.84 27.198 28.479 28.479 0 0 0 19.2 27.84c1.6 0 4.8 1.92 6.4 2.879 130.233 58.557 260.787 116.794 391.02 175.672a39.678 39.678 0 0 0 38.079 0l333.104-149.113c22.399-9.92 42.878-20.16 63.997-29.439z m-575.972-2.56a107.835 107.835 0 0 1-118.395 0 31.998 31.998 0 0 1 0-55.358 88.956 88.956 0 0 1 50.878-17.6 105.595 105.595 0 0 1 67.517 17.6 31.998 31.998 0 0 1 0 55.357z m218.55 0a106.555 106.555 0 0 1-119.035 0 31.998 31.998 0 0 1 0-54.718 100.795 100.795 0 0 1 63.997-17.6 91.516 91.516 0 0 1 52.157 16.64 31.998 31.998 0 0 1 2.88 55.677z m219.829 0a107.835 107.835 0 0 1-118.395 0 31.998 31.998 0 0 1 0-55.358 89.276 89.276 0 0 1 58.557-18.24 91.836 91.836 0 0 1 58.558 17.6 31.998 31.998 0 0 1 1.28 55.997zM470.495 437.1c-28.799-12.48-57.597-25.28-86.716-39.039-102.715-46.078-203.51-90.236-304.945-135.674a31.998 31.998 0 0 0-29.439-1.92 34.238 34.238 0 0 0-17.28 33.919v495.976a61.757 61.757 0 0 0 39.359 62.077c124.794 55.358 248.628 110.715 372.462 167.032 26.879 11.84 46.398 0 46.398-30.078V475.497a31.998 31.998 0 0 0-21.12-37.758zM285.224 680.286a31.998 31.998 0 0 1-54.398 2.88 95.995 95.995 0 0 1-21.119-75.196 134.394 134.394 0 0 1 14.4-42.878 31.998 31.998 0 0 1 54.077-4.16 91.836 91.836 0 0 1 22.399 59.517 102.075 102.075 0 0 1-15.36 59.837z m660.448-417.9L555.291 437.42a36.478 36.478 0 0 0-23.36 36.478v514.856a29.119 29.119 0 0 0 44.479 29.438L953.672 848.92a59.517 59.517 0 0 0 38.398-56.637V293.746c0-28.799-20.48-42.558-46.398-31.359zM704.084 840.6a31.998 31.998 0 0 1-55.038-2.88 109.115 109.115 0 0 1 7.04-118.074 31.998 31.998 0 0 1 55.037 4.16 103.355 103.355 0 0 1 13.44 55.357 95.995 95.995 0 0 1-20.48 61.437z m170.552-293.106a31.998 31.998 0 0 1-56.638-3.52 109.755 109.755 0 0 1 5.44-115.514 31.998 31.998 0 0 1 58.557 4.8 90.236 90.236 0 0 1 12.48 48.317 104.315 104.315 0 0 1-21.44 65.917z" />
                        </svg>
                    </button>
                    <button
                        className={`action-btn-integrated locate-btn ${locateStatus}`}
                        onClick={onLocate}
                        disabled={isTranslating || locateStatus === 'loading'}
                        title="获取当前位置"
                        type="button"
                    >
                        {locateStatus === 'loading' ? (
                            <svg className="spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                            </svg>
                        ) : (
                            <svg width="20" height="20" viewBox="0 0 1024 1024" fill="currentColor">
                                <path d="M702.932 777.584c-11.692-3.161-23.743 3.758-26.903 15.45-3.165 11.698 3.758 23.744 15.451 26.903 73.027 19.747 105.712 47.546 105.712 66.333 0 14.494-19.804 37.052-75.398 56.907-55.701 19.895-130.205 30.845-209.791 30.845-79.586 0-154.099-10.95-209.799-30.845-55.593-19.855-75.396-42.413-75.396-56.907 0-18.793 32.702-46.602 105.761-66.348 11.698-3.161 18.618-15.201 15.456-26.899-3.159-11.692-15.199-18.617-26.897-15.455-89.119 24.084-138.198 62.687-138.198 108.702 0 26.869 17.359 47.165 31.924 59.459 17.477 14.762 41.905 27.805 72.594 38.766 60.318 21.541 140.063 33.407 224.549 33.407 84.493 0 164.238-11.872 224.556-33.407 30.689-10.961 55.115-24.005 72.595-38.766 14.564-12.295 31.924-32.59 31.924-59.459 0-46-49.056-84.603-138.137-108.686v0zM422.048 826.725c23.419 26.842 56.222 42.223 90.118 42.223h0.005c34.028 0 66.802-15.506 90.080-42.569 7.059-7.696 67.087-73.789 127.916-160.351 88.146-125.43 132.837-229.369 132.837-308.923 0-47.367-9.283-93.344-27.597-136.64-17.684-41.803-42.986-79.343-75.212-111.563-32.219-32.218-69.751-57.526-111.554-75.202-43.302-18.315-89.278-27.603-136.639-27.603-47.367 0-93.344 9.289-136.641 27.603-41.802 17.678-79.342 42.985-111.561 75.202-32.219 32.226-57.526 69.759-75.202 111.563-18.315 43.297-27.603 89.273-27.603 136.64 0 79.552 44.724 183.524 132.929 309.029 61.247 87.146 121.682 153.568 128.124 160.59v0zM375.908 347.29c0-77.421 62.989-140.405 140.402-140.405 77.421 0 140.404 62.986 140.404 140.405 0 77.415-62.982 140.404-140.404 140.404-77.414 0-140.402-62.989-140.402-140.404v0zM375.908 347.29z" />
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            <div className="privacy-agreement-container">
                <label className="privacy-checkbox-label">
                    <input
                        type="checkbox"
                        checked={isAgreed}
                        onChange={handleAgreementChange}
                        disabled={isTranslating}
                        className="sr-only-checkbox"
                        id="privacy-agreement-checkbox"
                    />
                    <div className="custom-checkbox">
                        {isAgreed && (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                        )}
                    </div>
                    <span className="checkbox-text">
                        我已阅读并同意
                        <a
                            href="#"
                            onClick={(e) => { e.preventDefault(); setIsModalOpen(true); }}
                            className="privacy-link"
                        >
                            《用户隐私协议》
                        </a>
                    </span>
                </label>
            </div>

            <button
                className={`translate-btn ${isTranslating ? 'loading' : ''} ${!isAgreed ? 'disabled-btn' : ''}`}
                onClick={onTranslate}
                disabled={!value.trim() || isTranslating || !isAgreed}
            >
                {isTranslating ? (
                    <>
                        <svg className="spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                        </svg>
                        请求处理中...
                    </>
                ) : (
                    <>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6" />
                        </svg>
                        {!isAgreed ? '请先同意隐私协议' : '翻译地址'}
                    </>
                )}
            </button>

            <PrivacyPolicyModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAccept={() => {
                    setIsAgreed(true);
                    localStorage.setItem('privacy_agreed', 'true');
                }}
            />
        </div>
    );
}
