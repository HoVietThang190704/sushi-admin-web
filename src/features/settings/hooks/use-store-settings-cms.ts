'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import { App } from '@/components/ui';
import { catalogApi } from '@/features/catalog/api/catalog.api';
import { useUpdateStoreConfig } from './use-settings';
import {
  BrandStoryConfig,
  CulinaryNewsItem,
  CuratedCategoryItem,
  FooterConfig,
  HeroBannerItem,
  StoreBackgroundConfig,
  StoreBrandingConfig,
  StoreConfig,
} from '../types';
import {
  BrandStoryBlockKey,
  dataUrlToImageFile,
  DEFAULT_BRANDING_CONFIG,
  DEFAULT_BRAND_STORY,
  DEFAULT_CULINARY_NEWS,
  DEFAULT_CURATED_CATEGORIES,
  DEFAULT_FOOTER_CONFIG,
  DEFAULT_HERO_BANNERS,
  DEFAULT_STORE_BACKGROUND_CONFIG,
  FooterBlockKey,
  resolveBrandingConfig,
  resolveBrandStoryConfig,
  resolveFooterConfig,
  resolveStoreBackgroundConfig,
  UploadSection,
  UploadTarget,
} from '../components/store-settings-defaults';

export function useStoreSettingsCms(
  config: StoreConfig | undefined,
  setActiveTab: (tab: string) => void,
  fileInputRef: React.RefObject<HTMLInputElement | null>,
) {
  const { message } = App.useApp();
  const targetUploadRef = useRef<UploadTarget | null>(null);
  const updateMutation = useUpdateStoreConfig();

  const [customBanners, setCustomBanners] = useState<HeroBannerItem[] | null>(
    null,
  );
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);

  const [customBrandStory, setCustomBrandStory] =
    useState<BrandStoryConfig | null>(null);
  const [editingStoryBlock, setEditingStoryBlock] =
    useState<BrandStoryBlockKey | null>(null);

  const [customCategories, setCustomCategories] = useState<
    CuratedCategoryItem[] | null
  >(null);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null,
  );

  const [customNews, setCustomNews] = useState<CulinaryNewsItem[] | null>(null);
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);

  const [customFooter, setCustomFooter] = useState<FooterConfig | null>(null);
  const [editingFooterBlock, setEditingFooterBlock] =
    useState<FooterBlockKey | null>(null);

  const [customStoreBg, setCustomStoreBg] =
    useState<StoreBackgroundConfig | null>(null);
  const [isEditingStoreBg, setIsEditingStoreBg] = useState(false);

  const [customBranding, setCustomBranding] =
    useState<StoreBrandingConfig | null>(null);
  const [isEditingBranding, setIsEditingBranding] = useState(false);

  const [uploadingTarget, setUploadingTarget] = useState<UploadTarget | null>(
    null,
  );
  const [pendingCrop, setPendingCrop] = useState<{
    file: File;
    target: UploadTarget;
  } | null>(null);

  const banners: HeroBannerItem[] =
    customBanners !== null
      ? customBanners
      : Array.isArray(config?.heroBanners) && config.heroBanners.length > 0
        ? config.heroBanners
        : DEFAULT_HERO_BANNERS;

  const brandStory = resolveBrandStoryConfig(customBrandStory, config);

  const categories: CuratedCategoryItem[] =
    customCategories !== null
      ? customCategories
      : Array.isArray(config?.curatedCategories) &&
          config.curatedCategories.length > 0
        ? config.curatedCategories
        : DEFAULT_CURATED_CATEGORIES;

  const newsList: CulinaryNewsItem[] =
    customNews !== null
      ? customNews
      : Array.isArray(config?.culinaryNews) && config.culinaryNews.length > 0
        ? config.culinaryNews
        : DEFAULT_CULINARY_NEWS;

  const footerConfig = resolveFooterConfig(customFooter, config);
  const backgroundConfig = resolveStoreBackgroundConfig(customStoreBg, config);
  const brandingConfig = resolveBrandingConfig(customBranding, config);

  const handleBannerChange = useCallback(
    (id: string, field: keyof HeroBannerItem, value: string | boolean) => {
      setCustomBanners(
        banners.map((item) =>
          item.id === id ? { ...item, [field]: value } : item,
        ),
      );
    },
    [banners],
  );

  const handleAddBanner = useCallback(() => {
    if (banners.length >= 10) {
      message.warning('Tối đa 10 slide banner trên trang chủ!');
      return;
    }
    const newId = `banner-${Date.now()}`;
    setCustomBanners([
      ...banners,
      {
        id: newId,
        imageUrl: '',
        leadTitle: 'Khám phá hương vị mới',
        highlightTitle: 'Tinh Hoa Ẩm Thực Nhật Bản',
        description:
          'Thưởng thức các món sushi và sashimi tươi ngon được chế biến từ nguyên liệu tuyển chọn hàng ngày.',
        kanjiWatermark: '伝統 江戸 寿司',
        isActive: true,
      },
    ]);
    setEditingBannerId(newId);
  }, [banners, message]);

  const handleRemoveBanner = useCallback(
    (id: string) => {
      setCustomBanners(banners.filter((item) => item.id !== id));
      setEditingBannerId((prev) => (prev === id ? null : prev));
    },
    [banners],
  );

  const handleRestoreDefaultBanners = useCallback(() => {
    setCustomBanners(DEFAULT_HERO_BANNERS);
    message.info(
      'Đã nạp bộ 4 Banner mặc định. Nhấn "Lưu cấu hình" để áp dụng!',
    );
  }, [message]);

  const handleBrandStoryFieldChange = useCallback(
    (
      field: keyof Omit<BrandStoryConfig, 'pillars' | 'craftTiles'>,
      value: string,
    ) => {
      setCustomBrandStory({ ...brandStory, [field]: value });
    },
    [brandStory],
  );

  const handlePillarChange = useCallback(
    (idx: number, field: 'title' | 'description', value: string) => {
      const nextPillars = [...brandStory.pillars];
      nextPillars[idx] = { ...nextPillars[idx], [field]: value };
      setCustomBrandStory({ ...brandStory, pillars: nextPillars });
    },
    [brandStory],
  );

  const handleTileChange = useCallback(
    (idx: number, field: 'imageUrl' | 'caption', value: string) => {
      const nextTiles = [...brandStory.craftTiles];
      nextTiles[idx] = { ...nextTiles[idx], [field]: value };
      setCustomBrandStory({ ...brandStory, craftTiles: nextTiles });
    },
    [brandStory],
  );

  const handleRestoreDefaultBrandStory = useCallback(() => {
    setCustomBrandStory(DEFAULT_BRAND_STORY);
    message.info(
      'Đã nạp nội dung Triết lý & Câu chuyện thương hiệu mặc định. Nhấn "Lưu cấu hình" để áp dụng!',
    );
  }, [message]);

  const handleCategoryChange = useCallback(
    (id: string, field: keyof CuratedCategoryItem, value: string | boolean) => {
      setCustomCategories(
        categories.map((item) =>
          item.id === id ? { ...item, [field]: value } : item,
        ),
      );
    },
    [categories],
  );

  const handleAddCategory = useCallback(() => {
    if (categories.length >= 12) {
      message.warning('Tối đa 12 danh mục thực đơn đặc sắc trên trang chủ!');
      return;
    }
    const newId = `cat-${Date.now()}`;
    setCustomCategories([
      ...categories,
      {
        id: newId,
        title: 'DANH MỤC MỚI',
        japanese: '新メニュー',
        desc: 'Mô tả ngắn gọn về các món ăn nổi bật trong danh mục này.',
        imageUrl: '',
        targetCategory: '',
        isActive: true,
      },
    ]);
    setEditingCategoryId(newId);
  }, [categories, message]);

  const handleRemoveCategory = useCallback(
    (id: string) => {
      setCustomCategories(categories.filter((item) => item.id !== id));
      setEditingCategoryId((prev) => (prev === id ? null : prev));
    },
    [categories],
  );

  const handleRestoreDefaultCategories = useCallback(() => {
    setCustomCategories(DEFAULT_CURATED_CATEGORIES);
    message.info(
      'Đã nạp bộ 6 Thực đơn đặc sắc mặc định. Nhấn "Lưu cấu hình" để áp dụng!',
    );
  }, [message]);

  const handleNewsChange = useCallback(
    (id: string, field: keyof CulinaryNewsItem, value: string | boolean) => {
      setCustomNews(
        newsList.map((item) =>
          item.id === id ? { ...item, [field]: value } : item,
        ),
      );
    },
    [newsList],
  );

  const handleAddNews = useCallback(() => {
    if (newsList.length >= 12) {
      message.warning(
        'Tối đa 12 bài viết tin tức & khuyến mãi trên trang chủ!',
      );
      return;
    }
    const newId = `news-${Date.now()}`;
    const today = new Date();
    const formattedDate = `${String(today.getDate()).padStart(2, '0')}.${String(
      today.getMonth() + 1,
    ).padStart(2, '0')}.${today.getFullYear()}`;

    setCustomNews([
      ...newsList,
      {
        id: newId,
        title: 'Chương trình ưu đãi & ẩm thực mới',
        date: formattedDate,
        tag: 'Khuyến mãi',
        imageUrl: '',
        summary:
          'Chi tiết chương trình ưu đãi hấp dẫn dành cho thực khách đặt món trực tuyến tại Hanbi Sushi.',
        isActive: true,
      },
    ]);
    setEditingNewsId(newId);
  }, [newsList, message]);

  const handleRemoveNews = useCallback(
    (id: string) => {
      setCustomNews(newsList.filter((item) => item.id !== id));
      setEditingNewsId((prev) => (prev === id ? null : prev));
    },
    [newsList],
  );

  const handleRestoreDefaultNews = useCallback(() => {
    setCustomNews(DEFAULT_CULINARY_NEWS);
    message.info(
      'Đã nạp bộ 3 bài Tin tức & Khuyến mãi mặc định. Nhấn "Lưu cấu hình" để áp dụng!',
    );
  }, [message]);

  const handleFooterFieldChange = useCallback(
    <K extends keyof FooterConfig>(field: K, value: FooterConfig[K]) => {
      setCustomFooter({ ...footerConfig, [field]: value });
    },
    [footerConfig],
  );

  const handleRestoreDefaultFooter = useCallback(() => {
    setCustomFooter(DEFAULT_FOOTER_CONFIG);
    message.info(
      'Đã nạp cấu hình Chân trang & Hoa văn sóng biển Nhật Bản (Seigaiha) mặc định. Nhấn "Lưu cấu hình" để áp dụng!',
    );
  }, [message]);

  const handleStoreBgFieldChange = useCallback(
    <K extends keyof StoreBackgroundConfig>(
      field: K,
      value: StoreBackgroundConfig[K],
    ) => {
      setCustomStoreBg({ ...backgroundConfig, [field]: value });
    },
    [backgroundConfig],
  );

  const handleRestoreDefaultStoreBg = useCallback(() => {
    setCustomStoreBg(DEFAULT_STORE_BACKGROUND_CONFIG);
    message.info(
      'Đã khôi phục Nền cửa hàng về chế độ Nền trơn mặc định. Nhấn "Lưu cấu hình" để áp dụng!',
    );
  }, [message]);

  const handleBrandingFieldChange = useCallback(
    <K extends keyof StoreBrandingConfig>(
      field: K,
      value: StoreBrandingConfig[K],
    ) => {
      setCustomBranding({ ...brandingConfig, [field]: value });
    },
    [brandingConfig],
  );

  const handleRestoreDefaultBranding = useCallback(() => {
    setCustomBranding(DEFAULT_BRANDING_CONFIG);
    message.info(
      'Đã khôi phục Biểu tượng Tab & Tiêu đề trang mặc định. Nhấn "Lưu cấu hình" để áp dụng!',
    );
  }, [message]);

  const uploadBgFileToCdn = useCallback(
    async (
      section: 'storeBg' | 'footerBg' | 'branding' | 'ogImage',
      file: File,
      sourceLabel = 'Đã tải ảnh lên Cloudinary CDN thành công!',
    ): Promise<string | null> => {
      if (!file.type.startsWith('image/')) {
        message.error(
          'Vui lòng chọn hoặc dán file hình ảnh hợp lệ (PNG, JPG, WEBP)!',
        );
        return null;
      }
      if (file.size > 5 * 1024 * 1024) {
        message.error('Dung lượng ảnh tối đa cho phép là 5MB!');
        return null;
      }
      try {
        setUploadingTarget({ section, id: section });
        const res = await catalogApi.uploadImage(file);
        if (section === 'storeBg') {
          setCustomStoreBg((prev) => ({
            ...(prev ?? backgroundConfig),
            patternPreset: 'custom',
            customBgImageUrl: res.url,
          }));
        } else if (section === 'branding') {
          setCustomBranding((prev) => ({
            ...(prev ?? brandingConfig),
            faviconUrl: res.url,
          }));
        } else if (section === 'ogImage') {
          setCustomBranding((prev) => ({
            ...(prev ?? brandingConfig),
            ogImageUrl: res.url,
          }));
        } else {
          setCustomFooter((prev) => ({
            ...(prev ?? footerConfig),
            patternPreset: 'custom',
            customBgImageUrl: res.url,
          }));
        }
        message.success(sourceLabel);
        return res.url;
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Tải ảnh lên Cloudinary CDN thất bại';
        message.error(msg);
        return null;
      } finally {
        setUploadingTarget(null);
      }
    },
    [backgroundConfig, brandingConfig, footerConfig, message],
  );

  const handleBgUrlInputChange = useCallback(
    (
      section: 'storeBg' | 'footerBg' | 'branding' | 'ogImage',
      rawValue: string,
    ) => {
      const trimmed = rawValue.trim();
      if (trimmed.startsWith('data:image/')) {
        const convertedFile = dataUrlToImageFile(trimmed, section);
        if (!convertedFile) {
          message.error(
            'Chuỗi ảnh Base64 không hợp lệ. Vui lòng bấm "Chọn ảnh từ máy" hoặc dùng link ảnh trực tiếp (https://...)!',
          );
          return;
        }
        void uploadBgFileToCdn(
          section,
          convertedFile,
          'Đã tự động chuyển ảnh Base64 vừa dán lên Cloudinary CDN!',
        );
        return;
      }

      if (section === 'storeBg') {
        handleStoreBgFieldChange('customBgImageUrl', rawValue);
      } else if (section === 'branding') {
        handleBrandingFieldChange('faviconUrl', rawValue);
      } else if (section === 'ogImage') {
        handleBrandingFieldChange('ogImageUrl', rawValue);
      } else {
        handleFooterFieldChange('customBgImageUrl', rawValue);
      }
    },
    [
      handleBrandingFieldChange,
      handleFooterFieldChange,
      handleStoreBgFieldChange,
      message,
      uploadBgFileToCdn,
    ],
  );

  const handleBgInputPaste = useCallback(
    (
      section: 'storeBg' | 'footerBg' | 'branding' | 'ogImage',
      e: React.ClipboardEvent<HTMLInputElement>,
    ) => {
      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        const imgFile = Array.from(files).find((f) =>
          f.type.startsWith('image/'),
        );
        if (imgFile) {
          e.preventDefault();
          void uploadBgFileToCdn(
            section,
            imgFile,
            'Đã tải ảnh dán từ Clipboard lên Cloudinary CDN!',
          );
        }
      }
    },
    [uploadBgFileToCdn],
  );

  const triggerUpload = useCallback(
    (section: UploadSection, id: string) => {
      targetUploadRef.current = { section, id };
      fileInputRef.current?.click();
    },
    [fileInputRef],
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const target = targetUploadRef.current;
    if (!file || !target) return;

    if (!file.type.startsWith('image/')) {
      message.error('Vui lòng chọn file hình ảnh hợp lệ (PNG, JPG, WEBP)!');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      message.error('Dung lượng ảnh gốc tối đa cho phép là 15MB!');
      return;
    }

    setPendingCrop({ file, target });
    targetUploadRef.current = null;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const cancelCrop = () => setPendingCrop(null);

  const defaultCropAspect = useMemo(() => {
    const section = pendingCrop?.target.section;
    if (section === 'branding') return 1;
    if (section === 'ogImage') return 1.91;
    if (section === 'category' || section === 'storyTile') return 4 / 3;
    return 16 / 9;
  }, [pendingCrop]);

  const cropPreviewMode = useMemo(() => {
    return pendingCrop?.target.section === 'branding'
      ? ('favicon' as const)
      : ('cms' as const);
  }, [pendingCrop]);

  const cropPreviewTitle = useMemo(() => {
    const target = pendingCrop?.target;
    if (!target) return brandingConfig.siteTitle;
    if (target.section === 'banner') {
      const found = banners.find((b) => b.id === target.id);
      return found?.highlightTitle || brandingConfig.siteTitle;
    }
    if (target.section === 'category') {
      const found = categories.find((c) => c.id === target.id);
      return found?.title || brandingConfig.siteTitle;
    }
    if (target.section === 'news') {
      const found = newsList.find((n) => n.id === target.id);
      return found?.title || brandingConfig.siteTitle;
    }
    return brandingConfig.siteTitle;
  }, [pendingCrop, banners, categories, newsList, brandingConfig.siteTitle]);

  const confirmCropUpload = async (croppedFile: File) => {
    const target = pendingCrop?.target;
    if (!target) return;
    if (croppedFile.size > 5 * 1024 * 1024) {
      message.error('Dung lượng ảnh sau khi cắt tối đa 5MB!');
      return;
    }

    try {
      setUploadingTarget(target);
      const res = await catalogApi.uploadImage(croppedFile);
      if (target.section === 'banner') {
        handleBannerChange(target.id, 'imageUrl', res.url);
      } else if (target.section === 'category') {
        handleCategoryChange(target.id, 'imageUrl', res.url);
      } else if (target.section === 'news') {
        handleNewsChange(target.id, 'imageUrl', res.url);
      } else if (target.section === 'storyTile') {
        const tileIndex = Number(target.id);
        if (!Number.isNaN(tileIndex)) {
          handleTileChange(tileIndex, 'imageUrl', res.url);
        }
      } else if (target.section === 'footerBg') {
        setCustomFooter({
          ...footerConfig,
          patternPreset: 'custom',
          customBgImageUrl: res.url,
        });
      } else if (target.section === 'storeBg') {
        setCustomStoreBg({
          ...backgroundConfig,
          patternPreset: 'custom',
          customBgImageUrl: res.url,
        });
      } else if (target.section === 'branding') {
        setCustomBranding({
          ...brandingConfig,
          faviconUrl: res.url,
        });
      } else if (target.section === 'ogImage') {
        setCustomBranding({
          ...brandingConfig,
          ogImageUrl: res.url,
        });
      }
      setPendingCrop(null);
      message.success('Đã tải ảnh lên Cloudinary CDN thành công!');
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Tải ảnh lên CDN thất bại';
      message.error(msg);
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleSave = async (values: {
    customerOrderingEnabled: boolean;
    contactPhone: string;
  }) => {
    const invalidBanner = banners.find(
      (b) => !b.imageUrl || !b.imageUrl.trim(),
    );
    if (invalidBanner) {
      setActiveTab('homepage-cms');
      setEditingBannerId(invalidBanner.id);
      message.error(
        'Vui lòng tải ảnh lên CDN hoặc nhập đường dẫn URL ảnh cho Slide Banner!',
      );
      return;
    }

    const invalidStoryTile = brandStory.craftTiles.find(
      (tile) => !tile.imageUrl?.trim() || !tile.caption?.trim(),
    );
    if (invalidStoryTile) {
      setActiveTab('homepage-cms');
      setEditingStoryBlock('tiles');
      message.error(
        'Vui lòng cung cấp đủ 2 bức ảnh CDN và chú thích trong phần Câu chuyện thương hiệu!',
      );
      return;
    }

    const invalidCat = categories.find(
      (c) => !c.title?.trim() || !c.imageUrl?.trim(),
    );
    if (invalidCat) {
      setActiveTab('homepage-cms');
      setEditingCategoryId(invalidCat.id);
      message.error(
        'Vui lòng nhập đầy đủ Tên danh mục và Hình ảnh CDN cho mục Thực đơn đặc sắc!',
      );
      return;
    }

    const invalidNews = newsList.find(
      (n) => !n.title?.trim() || !n.imageUrl?.trim(),
    );
    if (invalidNews) {
      setActiveTab('homepage-cms');
      setEditingNewsId(invalidNews.id);
      message.error(
        'Vui lòng nhập đầy đủ Tiêu đề và Hình ảnh CDN cho bài Tin tức & Khuyến mãi!',
      );
      return;
    }

    let resolvedStoreBgUrl = backgroundConfig.customBgImageUrl?.trim() || '';
    if (resolvedStoreBgUrl.startsWith('data:image/')) {
      const converted = dataUrlToImageFile(resolvedStoreBgUrl, 'storeBg');
      if (!converted) {
        setActiveTab('homepage-cms');
        setIsEditingStoreBg(true);
        message.error(
          'Chuỗi ảnh nền Base64 không hợp lệ. Vui lòng bấm "Chọn ảnh từ máy" để tải lên CDN!',
        );
        return;
      }
      const uploadedUrl = await uploadBgFileToCdn(
        'storeBg',
        converted,
        'Đã tự động chuyển ảnh nền cửa hàng lên Cloudinary CDN!',
      );
      if (!uploadedUrl) {
        setActiveTab('homepage-cms');
        setIsEditingStoreBg(true);
        return;
      }
      resolvedStoreBgUrl = uploadedUrl;
    }

    if (backgroundConfig.patternPreset === 'custom' && !resolvedStoreBgUrl) {
      setActiveTab('homepage-cms');
      setIsEditingStoreBg(true);
      message.error(
        'Vui lòng tải ảnh nền cửa hàng lên CDN hoặc nhập URL ảnh (hoặc chọn Nền trơn / Hoa văn Nhật)!',
      );
      return;
    }

    if (resolvedStoreBgUrl.length > 8192) {
      setActiveTab('homepage-cms');
      setIsEditingStoreBg(true);
      message.error(
        'Đường dẫn URL ảnh nền cửa hàng quá dài (tối đa 8192 ký tự). Vui lòng tải ảnh lên Cloudinary CDN!',
      );
      return;
    }

    let resolvedFooterBgUrl = footerConfig.customBgImageUrl?.trim() || '';
    if (resolvedFooterBgUrl.startsWith('data:image/')) {
      const converted = dataUrlToImageFile(resolvedFooterBgUrl, 'footerBg');
      if (!converted) {
        setActiveTab('homepage-cms');
        setEditingFooterBlock('background');
        message.error(
          'Chuỗi ảnh nền chân trang Base64 không hợp lệ. Vui lòng bấm "Chọn ảnh từ máy" để tải lên CDN!',
        );
        return;
      }
      const uploadedUrl = await uploadBgFileToCdn(
        'footerBg',
        converted,
        'Đã tự động chuyển ảnh nền chân trang lên Cloudinary CDN!',
      );
      if (!uploadedUrl) {
        setActiveTab('homepage-cms');
        setEditingFooterBlock('background');
        return;
      }
      resolvedFooterBgUrl = uploadedUrl;
    }

    if (resolvedFooterBgUrl.length > 8192) {
      setActiveTab('homepage-cms');
      setEditingFooterBlock('background');
      message.error(
        'Đường dẫn URL ảnh nền chân trang quá dài (tối đa 8192 ký tự). Vui lòng tải ảnh lên Cloudinary CDN!',
      );
      return;
    }

    try {
      await updateMutation.mutateAsync({
        customerOrderingEnabled: values.customerOrderingEnabled,
        contactPhone: values.contactPhone?.trim(),
        heroBanners: banners.map((b) => ({
          ...b,
          imageUrl: b.imageUrl.trim(),
          leadTitle: b.leadTitle?.trim() || '',
          highlightTitle: b.highlightTitle?.trim() || '',
          description: b.description?.trim() || '',
          kanjiWatermark: b.kanjiWatermark?.trim() || '',
          isActive: b.isActive ?? true,
        })),
        brandStory: {
          cardBadge: brandStory.cardBadge?.trim() || '',
          cardTitle: brandStory.cardTitle?.trim() || '',
          cardQuote: brandStory.cardQuote?.trim() || '',
          cardSignature: brandStory.cardSignature?.trim() || '',
          cardKanji: brandStory.cardKanji?.trim() || '',
          storyLabel: brandStory.storyLabel?.trim() || '',
          storyHeading: brandStory.storyHeading?.trim() || '',
          storyParagraph1: brandStory.storyParagraph1?.trim() || '',
          storyParagraph2: brandStory.storyParagraph2?.trim() || '',
          pillars: brandStory.pillars.map((p) => ({
            title: p.title?.trim() || '',
            description: p.description?.trim() || '',
          })),
          craftTiles: brandStory.craftTiles.map((tile) => ({
            imageUrl: tile.imageUrl?.trim() || '',
            caption: tile.caption?.trim() || '',
          })),
        },
        curatedCategories: categories.map((c) => ({
          ...c,
          title: c.title.trim(),
          japanese: c.japanese?.trim() || '',
          desc: c.desc?.trim() || '',
          imageUrl: c.imageUrl.trim(),
          targetCategory: c.targetCategory?.trim() || '',
          isActive: c.isActive ?? true,
        })),
        culinaryNews: newsList.map((n) => ({
          ...n,
          title: n.title.trim(),
          date: n.date?.trim() || '',
          tag: n.tag?.trim() || 'Tin tức',
          imageUrl: n.imageUrl.trim(),
          summary: n.summary?.trim() || '',
          isActive: n.isActive ?? true,
        })),
        footerConfig: {
          patternPreset: footerConfig.patternPreset?.trim() || 'seigaiha',
          customBgImageUrl: resolvedFooterBgUrl,
          bgColor: footerConfig.bgColor?.trim() || '#0b0e14',
          overlayOpacity: footerConfig.overlayOpacity ?? 82,
          patternOpacity: footerConfig.patternOpacity ?? 16,
          brandDescription: footerConfig.brandDescription?.trim() || '',
          openingDays: footerConfig.openingDays?.trim() || '',
          openingHours: footerConfig.openingHours?.trim() || '',
          closingNote: footerConfig.closingNote?.trim() || '',
          addressNote: footerConfig.addressNote?.trim() || '',
          copyrightText: footerConfig.copyrightText?.trim() || '',
          facebookUrl: footerConfig.facebookUrl?.trim() || '',
          zaloUrl: footerConfig.zaloUrl?.trim() || '',
          tiktokUrl: footerConfig.tiktokUrl?.trim() || '',
          instagramUrl: footerConfig.instagramUrl?.trim() || '',
          youtubeUrl: footerConfig.youtubeUrl?.trim() || '',
          businessName: footerConfig.businessName?.trim() || '',
          taxCode: footerConfig.taxCode?.trim() || '',
          businessAddress: footerConfig.businessAddress?.trim() || '',
          foodSafetyCert: footerConfig.foodSafetyCert?.trim() || '',
          legalEmail: footerConfig.legalEmail?.trim() || '',
          privacyPolicyContent:
            footerConfig.privacyPolicyContent?.trim() || '',
          termsContent: footerConfig.termsContent?.trim() || '',
          policiesContent: footerConfig.policiesContent?.trim() || '',
        },
        backgroundConfig: {
          patternPreset: backgroundConfig.patternPreset?.trim() || 'none',
          customBgImageUrl: resolvedStoreBgUrl,
          imageSizing:
            backgroundConfig.imageSizing === 'repeat' ? 'repeat' : 'cover',
          overlayOpacity: backgroundConfig.overlayOpacity ?? 88,
          blurPx: backgroundConfig.blurPx ?? 0,
          patternOpacity: backgroundConfig.patternOpacity ?? 14,
          scope: backgroundConfig.scope || 'home_menu',
        },
        brandingConfig: {
          faviconUrl: brandingConfig.faviconUrl?.trim() || '',
          ogImageUrl: brandingConfig.ogImageUrl?.trim() || '',
          siteName: brandingConfig.siteName?.trim() || '',
          siteTitle: brandingConfig.siteTitle?.trim() || '',
          siteDescription: brandingConfig.siteDescription?.trim() || '',
          keywords: brandingConfig.keywords?.trim() || '',
        },
      });
      message.success(
        'Cập nhật cấu hình cửa hàng & Giao diện trang chủ thành công!',
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Cập nhật thất bại';
      message.error(msg);
    }
  };

  return {
    uploadingTarget,
    isSaving: updateMutation.isPending,
    banners,
    editingBannerId,
    setEditingBannerId,
    setCustomBanners,
    handleBannerChange,
    handleAddBanner,
    handleRemoveBanner,
    handleRestoreDefaultBanners,
    brandStory,
    editingStoryBlock,
    setEditingStoryBlock,
    handleBrandStoryFieldChange,
    handlePillarChange,
    handleTileChange,
    handleRestoreDefaultBrandStory,
    categories,
    editingCategoryId,
    setEditingCategoryId,
    setCustomCategories,
    handleCategoryChange,
    handleAddCategory,
    handleRemoveCategory,
    handleRestoreDefaultCategories,
    newsList,
    editingNewsId,
    setEditingNewsId,
    setCustomNews,
    handleNewsChange,
    handleAddNews,
    handleRemoveNews,
    handleRestoreDefaultNews,
    footerConfig,
    editingFooterBlock,
    setEditingFooterBlock,
    handleFooterFieldChange,
    handleRestoreDefaultFooter,
    backgroundConfig,
    isEditingStoreBg,
    setIsEditingStoreBg,
    handleStoreBgFieldChange,
    handleRestoreDefaultStoreBg,
    brandingConfig,
    isEditingBranding,
    setIsEditingBranding,
    handleBrandingFieldChange,
    handleRestoreDefaultBranding,
    handleBgUrlInputChange,
    handleBgInputPaste,
    triggerUpload,
    handleFileUpload,
    pendingCrop,
    defaultCropAspect,
    cropPreviewMode,
    cropPreviewTitle,
    cancelCrop,
    confirmCropUpload,
    handleSave,
  };
}
