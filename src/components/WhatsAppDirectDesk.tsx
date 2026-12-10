/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * K S Associates – Direct WhatsApp Consultation Form
 */

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { COMPANY_INFO } from '../data/company';
import { ServiceCategory } from '../types/app';
import { Icon } from './Icon';

interface WhatsAppDirectDeskProps {
  defaultService?: ServiceCategory | '';
  variant?: 'page' | 'modal';
}

type ServiceOption = ServiceCategory | 'General Consultation';

interface FormErrors {
  fullName?: string;
  phone?: string;
}

function validatePhone(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'Please enter a valid 10-digit phone or WhatsApp number.';
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    return 'Phone number should contain 10 to 15 digits.';
  }
  return undefined;
}

export const WhatsAppDirectDesk: React.FC<WhatsAppDirectDeskProps> = ({
  defaultService = '',
  variant = 'page',
}) => {
  const formId = useId();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState<ServiceOption>(defaultService || 'Construction');
  const [projectStage, setProjectStage] = useState('New Project Planning');
  const [location, setLocation] = useState('');
  const [details, setDetails] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (defaultService) {
      setService(defaultService);
    }
  }, [defaultService]);

  const formattedMessage = useMemo(() => {
    const lines = [
      'Hello K S Associates,',
      '',
      fullName.trim() ? `Name: ${fullName.trim()}` : null,
      phone.trim() ? `Phone: ${phone.trim()}` : null,
      `Service: ${service}`,
      `Project Stage: ${projectStage}`,
      location.trim() ? `Site Location: ${location.trim()}` : 'Site Location: Feroke / Calicut',
      details.trim() ? `Project Details: ${details.trim()}` : null,
      '',
      'Please share availability for an engineering consultation / quote.',
    ].filter((line): line is string => line !== null);

    return lines.join('\n');
  }, [fullName, phone, service, projectStage, location, details]);

  const whatsappUrl = useMemo(() => {
    return `https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodeURIComponent(
      formattedMessage
    )}`;
  }, [formattedMessage]);

  const runValidation = (): boolean => {
    const nextErrors: FormErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your name (at least 2 characters).';
    }
    const phoneErr = validatePhone(phone);
    if (phoneErr) {
      nextErrors.phone = phoneErr;
    }

    setErrors(nextErrors);

    if (nextErrors.fullName) {
      nameInputRef.current?.focus();
      return false;
    }
    if (nextErrors.phone) {
      phoneInputRef.current?.focus();
      return false;
    }
    return true;
  };

  const handleWhatsAppClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!runValidation()) {
      event.preventDefault();
      setIsSubmitted(false);
      return;
    }
    setIsSubmitted(true);
  };

  const handleCopyBrief = async () => {
    if (!runValidation()) {
      setIsSubmitted(false);
      return;
    }
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(formattedMessage);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const helper = document.createElement('textarea');
        helper.value = formattedMessage;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        copied = document.execCommand('copy');
        document.body.removeChild(helper);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setCopiedBrief(true);
      setIsSubmitted(true);
      window.setTimeout(() => setCopiedBrief(false), 3000);
    } else {
      setCopiedBrief(false);
    }
  };

  const nameId = `${formId}-name`;
  const nameErrorId = `${formId}-name-err`;
  const phoneId = `${formId}-phone`;
  const phoneErrorId = `${formId}-phone-err`;
  const serviceId = `${formId}-service`;
  const stageId = `${formId}-stage`;
  const locationId = `${formId}-location`;
  const detailsId = `${formId}-details`;

  return (
    <form onSubmit={(e) => e.preventDefault()} noValidate className="ks-form-grid">
      <div className="ks-form-grid ks-form-grid--2">
        <div>
          <label htmlFor={nameId} className="ks-label">
            Full Name <span aria-hidden="true" className="text-[#991B1B]">*</span>
          </label>
          <input
            ref={nameInputRef}
            id={nameId}
            name="fullName"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) {
                setErrors((prev) => ({ ...prev, fullName: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? nameErrorId : undefined}
            placeholder="Enter your name"
            className="ks-input"
          />
          {errors.fullName && (
            <p id={nameErrorId} role="alert" className="mt-1 text-xs font-medium text-[#991B1B]">
              {errors.fullName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={phoneId} className="ks-label">
            Phone / WhatsApp Number <span aria-hidden="true" className="text-[#991B1B]">*</span>
          </label>
          <input
            ref={phoneInputRef}
            id={phoneId}
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            maxLength={24}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) {
                setErrors((prev) => ({ ...prev, phone: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? phoneErrorId : undefined}
            placeholder={COMPANY_INFO.displayPhone}
            className="ks-input"
          />
          {errors.phone && (
            <p id={phoneErrorId} role="alert" className="mt-1 text-xs font-medium text-[#991B1B]">
              {errors.phone}
            </p>
          )}
        </div>
      </div>

      <div className="ks-form-grid ks-form-grid--2">
        <div>
          <label htmlFor={serviceId} className="ks-label">Service Required</label>
          <select
            id={serviceId}
            name="service"
            value={service}
            onChange={(e) => setService(e.target.value as ServiceOption)}
            className="ks-input"
          >
            <option value="Construction">Construction &amp; RCC Works</option>
            <option value="Survey">Land &amp; Route Survey</option>
            <option value="General Consultation">Full Consultation</option>
          </select>
        </div>

        <div>
          <label htmlFor={stageId} className="ks-label">Project Stage</label>
          <select
            id={stageId}
            name="projectStage"
            value={projectStage}
            onChange={(e) => setProjectStage(e.target.value)}
            className="ks-input"
          >
            <option value="New Project Planning">New Project Planning</option>
            <option value="Site Survey Needed">Site Survey Needed</option>
            <option value="Drawings Ready">Drawings Ready</option>
            <option value="Ongoing Site">Ongoing Site</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={locationId} className="ks-label">Site Location</label>
        <input
          id={locationId}
          name="location"
          type="text"
          maxLength={140}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. Feroke, Kozhikode / Malappuram"
          className="ks-input"
        />
      </div>

      <div>
        <label htmlFor={detailsId} className="ks-label">Project Brief / Requirements</label>
        <textarea
          id={detailsId}
          name="details"
          rows={variant === 'modal' ? 3 : 4}
          maxLength={1000}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Share plot extent, proposed built-up area, survey scope, or construction requirements..."
          className="ks-input resize-y"
        />
      </div>

      {isSubmitted && (
        <div
          role="status"
          aria-live="polite"
          className="p-3 bg-[#ECFDF5] border border-[#15803D]/30 rounded-[2px] text-xs text-[#14532D] flex items-start gap-2"
        >
          <Icon name="check-circle" className="ks-icon ks-icon--md text-[#15803D] mt-0.5" />
          <span>
            {copiedBrief
              ? 'Enquiry brief copied to clipboard. You can paste it directly into WhatsApp or email.'
              : 'Your engineering brief is ready and opening in WhatsApp. You can also call us directly if preferred.'}
          </span>
        </div>
      )}

      <div className={`flex flex-col ${variant === 'page' ? 'sm:flex-row sm:flex-wrap' : ''} gap-3 pt-1`}>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleWhatsAppClick}
          className="ks-btn ks-btn--wa"
        >
          <Icon name="whatsapp" className="ks-icon ks-icon--md" />
          Send via WhatsApp
          <Icon name="arrow-up-right" className="ks-icon ks-icon--md" />
        </a>

        {variant === 'modal' && (
          <button
            type="button"
            onClick={() => void handleCopyBrief()}
            className="ks-btn ks-btn--subtle"
          >
            <Icon name={copiedBrief ? 'check' : 'copy'} className="ks-icon ks-icon--md ks-icon--accent" />
            <span>{copiedBrief ? 'Copied Brief' : 'Copy Brief'}</span>
          </button>
        )}

        <a href={`tel:${COMPANY_INFO.phone}`} className="ks-btn ks-btn--subtle">
          <Icon name="phone" className="ks-icon ks-icon--md ks-icon--accent" />
          <span>
            Call <strong className="font-numeric">{COMPANY_INFO.displayPhone}</strong>
          </span>
        </a>
      </div>
    </form>
  );
};
