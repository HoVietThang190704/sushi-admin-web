'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Form,
  Storefront,
  AdminSaveBar,
  Tabs,
  ImageCropModal,
  FloppyDisk,
  Images,
  Globe,
  ShieldCheck,
} from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { useStoreConfig } from '../hooks/use-settings';
import { useStoreSettingsCms } from '../hooks/use-store-settings-cms';
import { BrandStorySection } from './brand-story-section';
import { CulinaryNewsSection } from './culinary-news-section';
import { CuratedCategoriesSection } from './curated-categories-section';
import { FooterSettingsSection } from './footer-settings-section';
import { HeroBannersSection } from './hero-banners-section';
import { LegalSettingsSection } from './legal-settings-section';
import { StoreBackgroundSection } from './store-background-section';
import { StoreBrandingSection } from './store-branding-section';
import { StoreOperationsSection } from './store-operations-section';

export function StoreSettingsView() {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState<string>('operations');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: config, isLoading } = useStoreConfig();
  const cms = useStoreSettingsCms(config, setActiveTab, fileInputRef);

  const isOrderingEnabled = Form.useWatch('customerOrderingEnabled', form);

  useEffect(() => {
    if (config) {
      form.setFieldsValue({
        customerOrderingEnabled: config.customerOrderingEnabled ?? true,
        contactPhone: config.contactPhone || '',
      });
    }
  }, [config, form]);

  return (
    <div className="space-y-4 max-w-4xl md:pb-20">
      <input
        type="file"
        ref={fileInputRef}
        onChange={cms.handleFileUpload}
        accept="image/*"
        hidden
        aria-hidden="true"
        tabIndex={-1}
        style={{
          display: 'none',
          position: 'absolute',
          width: 0,
          height: 0,
          opacity: 0,
          pointerEvents: 'none',
        }}
      />

      <Form
        form={form}
        layout="vertical"
        onFinish={cms.handleSave}
        disabled={isLoading}
        initialValues={{
          customerOrderingEnabled: true,
          contactPhone: '',
        }}
      >
        <div className="space-y-4">
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: 'operations',
                label: (
                  <span className="flex items-center gap-2 font-medium">
                    <Storefront size={16} />
                    <span>{t('storeSettingsPage.tabOperationsBranding')}</span>
                  </span>
                ),
                children: (
                  <div className="space-y-4 pt-1">
                    <StoreOperationsSection
                      isOrderingEnabled={isOrderingEnabled}
                    />
                    <StoreBrandingSection
                      brandingConfig={cms.brandingConfig}
                      isEditing={cms.isEditingBranding}
                      onChangeEditing={cms.setIsEditingBranding}
                      isUploading={cms.uploadingTarget?.section === 'branding'}
                      isUploadingOgImage={
                        cms.uploadingTarget?.section === 'ogImage'
                      }
                      onRestoreDefault={cms.handleRestoreDefaultBranding}
                      onFieldChange={cms.handleBrandingFieldChange}
                      onTriggerUpload={() =>
                        cms.triggerUpload('branding', 'branding')
                      }
                      onUrlInputChange={(val) =>
                        cms.handleBgUrlInputChange('branding', val)
                      }
                      onInputPaste={(e) =>
                        cms.handleBgInputPaste('branding', e)
                      }
                      onTriggerOgUpload={() =>
                        cms.triggerUpload('ogImage', 'ogImage')
                      }
                      onOgUrlInputChange={(val) =>
                        cms.handleBgUrlInputChange('ogImage', val)
                      }
                      onOgInputPaste={(e) =>
                        cms.handleBgInputPaste('ogImage', e)
                      }
                    />
                  </div>
                ),
              },
              {
                key: 'homepage-cms',
                label: (
                  <span className="flex items-center gap-2 font-medium">
                    <Images size={16} />
                    <span>{t('storeSettingsPage.tabHomepageCms')}</span>
                  </span>
                ),
                children: (
                  <div className="space-y-4 pt-1">
                    <StoreBackgroundSection
                      backgroundConfig={cms.backgroundConfig}
                      isEditing={cms.isEditingStoreBg}
                      onChangeEditing={cms.setIsEditingStoreBg}
                      isUploading={cms.uploadingTarget?.section === 'storeBg'}
                      onRestoreDefault={cms.handleRestoreDefaultStoreBg}
                      onFieldChange={cms.handleStoreBgFieldChange}
                      onTriggerUpload={() =>
                        cms.triggerUpload('storeBg', 'storeBg')
                      }
                      onUrlInputChange={(val) =>
                        cms.handleBgUrlInputChange('storeBg', val)
                      }
                      onInputPaste={(e) => cms.handleBgInputPaste('storeBg', e)}
                    />

                    <HeroBannersSection
                      banners={cms.banners}
                      editingBannerId={cms.editingBannerId}
                      onChangeEditingBannerId={cms.setEditingBannerId}
                      uploadingTarget={cms.uploadingTarget}
                      onAddBanner={cms.handleAddBanner}
                      onRemoveBanner={cms.handleRemoveBanner}
                      onBannerChange={cms.handleBannerChange}
                      onReplaceBanners={cms.setCustomBanners}
                      onRestoreDefault={cms.handleRestoreDefaultBanners}
                      onTriggerUpload={(id) => cms.triggerUpload('banner', id)}
                    />

                    <BrandStorySection
                      brandStory={cms.brandStory}
                      editingStoryBlock={cms.editingStoryBlock}
                      onChangeEditingStoryBlock={cms.setEditingStoryBlock}
                      uploadingTarget={cms.uploadingTarget}
                      onFieldChange={cms.handleBrandStoryFieldChange}
                      onPillarChange={cms.handlePillarChange}
                      onTileChange={cms.handleTileChange}
                      onRestoreDefault={cms.handleRestoreDefaultBrandStory}
                      onTriggerTileUpload={(idx) =>
                        cms.triggerUpload('storyTile', String(idx))
                      }
                    />

                    <CuratedCategoriesSection
                      categories={cms.categories}
                      editingCategoryId={cms.editingCategoryId}
                      onChangeEditingCategoryId={cms.setEditingCategoryId}
                      uploadingTarget={cms.uploadingTarget}
                      onAddCategory={cms.handleAddCategory}
                      onRemoveCategory={cms.handleRemoveCategory}
                      onCategoryChange={cms.handleCategoryChange}
                      onReplaceCategories={cms.setCustomCategories}
                      onRestoreDefault={cms.handleRestoreDefaultCategories}
                      onTriggerUpload={(id) =>
                        cms.triggerUpload('category', id)
                      }
                    />

                    <CulinaryNewsSection
                      newsList={cms.newsList}
                      editingNewsId={cms.editingNewsId}
                      onChangeEditingNewsId={cms.setEditingNewsId}
                      uploadingTarget={cms.uploadingTarget}
                      onAddNews={cms.handleAddNews}
                      onRemoveNews={cms.handleRemoveNews}
                      onNewsChange={cms.handleNewsChange}
                      onReplaceNews={cms.setCustomNews}
                      onRestoreDefault={cms.handleRestoreDefaultNews}
                      onTriggerUpload={(id) => cms.triggerUpload('news', id)}
                    />
                  </div>
                ),
              },
              {
                key: 'footer',
                label: (
                  <span className="flex items-center gap-2 font-medium">
                    <Globe size={16} />
                    <span>{t('storeSettingsPage.tabFooterSocial')}</span>
                  </span>
                ),
                children: (
                  <div className="space-y-4 pt-1">
                    <FooterSettingsSection
                      footerConfig={cms.footerConfig}
                      siteName={cms.brandingConfig.siteName}
                      editingFooterBlock={cms.editingFooterBlock}
                      onChangeEditingFooterBlock={cms.setEditingFooterBlock}
                      isUploading={cms.uploadingTarget?.section === 'footerBg'}
                      onRestoreDefault={cms.handleRestoreDefaultFooter}
                      onFieldChange={cms.handleFooterFieldChange}
                      onTriggerUpload={() =>
                        cms.triggerUpload('footerBg', 'footer')
                      }
                      onUrlInputChange={(val) =>
                        cms.handleBgUrlInputChange('footerBg', val)
                      }
                      onInputPaste={(e) =>
                        cms.handleBgInputPaste('footerBg', e)
                      }
                    />
                  </div>
                ),
              },
              {
                key: 'legal',
                label: (
                  <span className="flex items-center gap-2 font-medium">
                    <ShieldCheck size={16} />
                    <span>{t('storeSettingsPage.tabLegalPolicies')}</span>
                  </span>
                ),
                children: (
                  <LegalSettingsSection
                    footerConfig={cms.footerConfig}
                    onFieldChange={cms.handleFooterFieldChange}
                  />
                ),
              },
            ]}
          />

          <AdminSaveBar
            onSave={() => form.submit()}
            saveLabel={t('storeSettingsPage.saveBtn')}
            loading={cms.isSaving}
            icon={<FloppyDisk size={17} weight="bold" />}
          />
        </div>
      </Form>

      <ImageCropModal
        file={cms.pendingCrop?.file ?? null}
        defaultAspect={cms.defaultCropAspect}
        previewMode={cms.cropPreviewMode}
        previewTitle={cms.cropPreviewTitle}
        onCancel={cms.cancelCrop}
        onConfirm={cms.confirmCropUpload}
      />
    </div>
  );
}
