import { useState, useEffect, useMemo } from 'react';
import Lottie from 'lottie-react';
import loaderCatData from '../assets/loadercat.json';
import type { TranslatedAddress } from '../types';
import { CopyButton } from './CopyButton';
import { abbreviateAddress } from '../lib/utils';
import { submitFeedback } from '../lib/api';
import './ResultPanel.css';

interface ResultPanelProps {
    result: TranslatedAddress | null;
    useAbbreviation: boolean;
    onAbbreviationChange: (value: boolean) => void;
    isLoading: boolean;
    error: string | null;
    originalAddress: string;
}

export function ResultPanel({
    result,
    useAbbreviation,
    onAbbreviationChange,
    isLoading,
    error,
    originalAddress,
}: ResultPanelProps) {
    const [feedbackStatus, setFeedbackStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

    useEffect(() => {
        setFeedbackStatus('idle');
    }, [result]);

    const handleFeedback = async () => {
        if (!result || !originalAddress) return;
        setFeedbackStatus('loading');
        try {
            await submitFeedback({
                original_address: originalAddress,
                parsed_result: result,
            });
            setFeedbackStatus('success');
            // Reset to idle after 5 seconds so they can submit again for new ones if needed, 
            // but the useEffect will also reset it on new results.
        } catch (error) {
            console.error('Feedback failed:', error);
            setFeedbackStatus('error');
            setTimeout(() => setFeedbackStatus('idle'), 3000);
        }
    };

    const displayResult = useMemo(() => {
        if (!result) return null;
        if (!useAbbreviation) return result;

        return {
            ...result,
            fullAddress: abbreviateAddress(result.fullAddress),
            addressLine1: abbreviateAddress(result.addressLine1),
            addressLine2: abbreviateAddress(result.addressLine2),
        };
    }, [result, useAbbreviation]);

    if (error) {
        return (
            <div className="result-panel error-state">
                <div className="error-content error-shake">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <h3>翻译失败</h3>
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="result-panel">
                <div className="result-header">
                    <span className="result-title" style={{ color: 'var(--text-secondary)' }}>TRANSLATING...</span>
                </div>
                <div className="skeleton-container">
                    <div className="skeleton" style={{ width: '100%', height: '48px' }} />
                    <div className="skeleton" style={{ width: '80%', height: '24px' }} />
                    <div className="skeleton" style={{ width: '60%', height: '24px' }} />
                    <div className="skeleton" style={{ width: '40%', height: '24px' }} />
                </div>
            </div>
        );
    }

    if (!displayResult) {
        return (
            <div className="result-panel empty-state-container">
                <div className="empty-state-content">
                    <div className="empty-state-icon" style={{ opacity: 1 }}>
                        <Lottie
                            animationData={loaderCatData}
                            loop={true}
                            style={{ width: 200, height: 160 }}
                        />
                    </div>
                    <div className="empty-state-text">
                        <p>在上方输入中文地址，即刻获取精准的标准英文翻译、邮编及地图定位校验。</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="result-panel">
            <div className="result-header">
                <span className="result-title">✓ 解析结果</span>
                <label className="abbreviation-toggle">
                    <span>缩写</span>
                    <input
                        type="checkbox"
                        checked={useAbbreviation}
                        onChange={(e) => onAbbreviationChange(e.target.checked)}
                    />
                    <span className="toggle-slider" />
                </label>
            </div>

            <div className="full-address">
                <div className="field-label">完整地址</div>
                <div className="field-row">
                    <span className="field-value">{displayResult.fullAddress}</span>
                    <CopyButton text={displayResult.fullAddress} />
                </div>
            </div>

            <div className="address-breakdown">
                <div className="breakdown-title">地址拆解</div>
                <div className="breakdown-grid">
                    {/* Address Line 1 - Full Width */}
                    <div className="result-field full-width" style={{ animationDelay: '0.05s' }}>
                        <div className="field-label">ADDRESS LINE 1</div>
                        <div className="field-row">
                            <span className="field-value">{displayResult.addressLine1}</span>
                            <CopyButton text={displayResult.addressLine1} />
                        </div>
                    </div>

                    {/* Address Line 2 - Full Width */}
                    {displayResult.addressLine2 && (
                        <div className="result-field full-width" style={{ animationDelay: '0.1s' }}>
                            <div className="field-label">ADDRESS LINE 2</div>
                            <div className="field-row">
                                <span className="field-value">{displayResult.addressLine2}</span>
                                <CopyButton text={displayResult.addressLine2} />
                            </div>
                        </div>
                    )}

                    {/* City & State Row */}
                    <div className="split-row" style={{ animationDelay: '0.15s' }}>
                        <div className="result-field">
                            <div className="field-label">CITY</div>
                            <div className="field-row">
                                <span className="field-value">{displayResult.city}</span>
                                <CopyButton text={displayResult.city} />
                            </div>
                        </div>

                        <div className="result-field">
                            <div className="field-label">STATE/PROVINCE</div>
                            <div className="field-row">
                                <span className="field-value">{displayResult.state || displayResult.city || '-'}</span>
                                {(displayResult.state || displayResult.city) && <CopyButton text={displayResult.state || displayResult.city} />}
                            </div>
                        </div>

                    </div>

                    {/* Postal Code & Country */}
                    <div className="split-row" style={{ animationDelay: '0.2s' }}>
                        <div className="result-field">
                            <div className="field-label">POSTAL CODE</div>
                            <div className="field-row">
                                <span className="field-value">{displayResult.postalCode || '-'}</span>
                                <div className="field-actions" style={{ display: 'flex', gap: '4px' }}>
                                    <a
                                        href={`https://www.baidu.com/s?wd=${encodeURIComponent(`${originalAddress.trim()} 邮编`)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="search-link-btn"
                                        title="去百度搜索查询此地的邮编"
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <circle cx="11" cy="11" r="8" />
                                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                        </svg>
                                    </a>
                                    {displayResult.postalCode && <CopyButton text={displayResult.postalCode} />}
                                </div>
                            </div>
                        </div>

                        <div className="result-field">
                            <div className="field-label">COUNTRY</div>
                            <div className="field-row">
                                <span className="field-value">{displayResult.country}</span>
                                <CopyButton text={displayResult.country} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="feedback-container">
                <button
                    className={`feedback-btn ${feedbackStatus}`}
                    onClick={handleFeedback}
                    disabled={feedbackStatus !== 'idle'}
                >
                    {feedbackStatus === 'idle' && '翻译不准？点击反馈'}
                    {feedbackStatus === 'loading' && '提交中...'}
                    {feedbackStatus === 'success' && '✓ 感谢反馈'}
                    {feedbackStatus === 'error' && '❌ 提交失败，请重试'}
                </button>
            </div>

            <p className="result-disclaimer">
                翻译结果由 AI 自动生成，仅供参考。用于邮寄、清关、签证、开户等正式场景前，请以邮政、物流或官方机构核验的信息为准；因直接使用翻译结果造成的退件、延误或其他损失，本工具不承担责任。
            </p>
        </div>
    );
}
