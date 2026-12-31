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

export const VIETNAM_PHONE_REGEX =
  /^(0|\+84)[35789]\d{8}$|^1[89]00\d{4,6}$|^(02\d{1,2})\d{7,8}$/;

export type BrandStoryBlockKey = 'card' | 'story' | 'pillars' | 'tiles';
export type FooterBlockKey = 'background' | 'content';

export type UploadSection =
  | 'banner'
  | 'category'
  | 'news'
  | 'storyTile'
  | 'footerBg'
  | 'storeBg'
  | 'branding'
  | 'ogImage';

export interface UploadTarget {
  section: UploadSection;
  id: string;
}

export function dataUrlToImageFile(
  dataUrl: string,
  filePrefix = 'background',
): File | null {
  try {
    const trimmed = dataUrl.trim();
    const match = trimmed.match(
      /^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/,
    );
    if (!match) return null;
    const mime = match[1].toLowerCase();
    const base64Data = match[2].replace(/\s+/g, '');
    const binaryStr = atob(base64Data);
    const len = binaryStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    const ext =
      mime === 'image/png'
        ? 'png'
        : mime === 'image/webp'
          ? 'webp'
          : mime === 'image/gif'
            ? 'gif'
            : 'jpg';
    return new File([bytes], `${filePrefix}-${Date.now()}.${ext}`, {
      type: mime,
    });
  } catch {
    return null;
  }
}

export const DEFAULT_HERO_BANNERS: HeroBannerItem[] = [
  {
    id: 'authentic-sushi',
    imageUrl:
      'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1920&q=85',
    leadTitle: 'Hương vị tinh tế của',
    highlightTitle: 'Ẩm thực Sushi Nhật Bản',
    description:
      'Thưởng thức nghệ thuật sushi tươi ngon từ nguồn hải sản cao cấp nhập khẩu chính gốc. Trải nghiệm chất lượng và tinh hoa ẩm thực truyền thống xứ sở Phù Tang.',
    kanjiWatermark: '伝統 江戸 寿司',
    isActive: true,
  },
  {
    id: 'premium-sashimi',
    imageUrl:
      'https://images.unsplash.com/photo-1534482421-64566f976cfa?auto=format&fit=crop&w=1920&q=85',
    leadTitle: 'Tuyệt tác tươi ngon từ',
    highlightTitle: 'Sashimi Hải Sản Thượng Hạng',
    description:
      'Cá hồi Na Uy béo ngậy, cá ngừ đại dương và sò điệp Hokkaido được tuyển chọn mới mỗi ngày, cắt lát tinh tế giữ trọn vị ngọt nguyên bản từ đại dương.',
    kanjiWatermark: '新鮮 極上 刺身',
    isActive: true,
  },
  {
    id: 'artisan-nigiri',
    imageUrl:
      'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=1920&q=85',
    leadTitle: 'Tâm huyết nghệ nhân trong',
    highlightTitle: 'Từng Tuyệt Phẩm Nigiri',
    description:
      'Sự kết hợp hài hòa giữa hạt gạo Nhật dẻo thơm trộn giấm ủ truyền thống cùng kỹ nghệ nắm sushi chuẩn mực của các đầu bếp lành nghề.',
    kanjiWatermark: '職人 匠技 握り',
    isActive: true,
  },
  {
    id: 'signature-combo',
    imageUrl:
      'https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=1920&q=85',
    leadTitle: 'Trọn vẹn bữa tiệc cùng',
    highlightTitle: 'Khay Combo Tươi Lạnh Tận Nơi',
    description:
      'Bài trí cân đối theo triết lý ngũ sắc Nhật Bản, đóng hộp giữ lạnh chuyên dụng giúp mỗi phần ăn giao đến tay bạn luôn tươi ngon như thưởng thức tại quầy.',
    kanjiWatermark: '彩り 特選 盛合',
    isActive: true,
  },
];

export const DEFAULT_CURATED_CATEGORIES: CuratedCategoryItem[] = [
  {
    id: 'sashimi',
    title: 'SASHIMI',
    japanese: '刺身',
    desc: 'Cá hồi Na Uy, cá ngừ đại dương và sò điệp tươi ngon chuẩn lát cắt tinh tế.',
    imageUrl:
      'https://images.unsplash.com/photo-1534482421-64566f976cfa?auto=format&fit=crop&w=800&q=80',
    targetCategory: 'sashimi',
    isActive: true,
  },
  {
    id: 'sushi',
    title: 'SUSHI NIGIRI',
    japanese: '握り寿司',
    desc: 'Hạt cơm dẻo hòa quyện giấm ủ kết hợp tinh tế cùng hải sản tươi cao cấp.',
    imageUrl:
      'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=800&q=80',
    targetCategory: 'nigiri',
    isActive: true,
  },
  {
    id: 'combo',
    title: 'SET COMBO & ROLL',
    japanese: '盛り合わせ',
    desc: 'Hộp sushi cuộn Maki và Nigiri phong phú, lựa chọn trọn vẹn cho bữa ăn tiện lợi.',
    imageUrl:
      'https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=800&q=80',
    targetCategory: 'roll',
    isActive: true,
  },
  {
    id: 'grilled',
    title: 'MÓN NƯỚNG & KHAI VỊ',
    japanese: '焼き物・前菜',
    desc: 'Lươn nướng sốt Kabayaki óng ánh, cá hồi áp chảo cùng các món khai vị hấp dẫn.',
    imageUrl:
      'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
    targetCategory: 'entrée',
    isActive: true,
  },
  {
    id: 'rice-noodle',
    title: 'CƠM & MÌ NHẬT',
    japanese: '丼・麺類',
    desc: 'Cơm bát Donburi ấm nóng, mì Udon cùng Ramen nước dùng hầm thanh ngọt tự nhiên.',
    imageUrl:
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    targetCategory: 'cơm',
    isActive: true,
  },
  {
    id: 'dessert',
    title: 'ĐỒ UỐNG & TRÁNG MIỆNG',
    japanese: '甘味・お飲み物',
    desc: 'Trà xanh gạo rang Genmaicha, kem Matcha Hokkaido cùng bánh Mochi thanh ngọt.',
    imageUrl:
      'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80',
    targetCategory: 'uống',
    isActive: true,
  },
];

export const DEFAULT_CULINARY_NEWS: CulinaryNewsItem[] = [
  {
    id: '1',
    title: 'Bí mật vị Umami: Chìa khoá tạo nên hương vị sushi trọn vẹn',
    date: '16.10.2026',
    tag: 'Văn hoá ẩm thực',
    imageUrl:
      'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=800&q=80',
    summary:
      'Khám phá sự phối hợp tinh tế giữa tảo bẹ Kombu, cá ngừ bào Katsuobushi và nước tương lên men truyền thống.',
    isActive: true,
  },
  {
    id: '2',
    title: 'Sanma & Cá thu dao Nhật Bản: Tinh hoa hải sản mùa thu',
    date: '17.09.2026',
    tag: 'Mùa nguyên liệu',
    imageUrl:
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80',
    summary:
      'Mùa cá béo nhất trong năm được tuyển chọn trực tiếp và phục vụ trong các set sashimi đặc biệt của tháng.',
    isActive: true,
  },
  {
    id: '3',
    title: 'Ưu đãi đặt trước Take Away: Tiết kiệm 15% cho đơn hàng online',
    date: '14.08.2026',
    tag: 'Khuyến mãi',
    imageUrl:
      'https://images.unsplash.com/photo-1557872943-16a5ac26437e?auto=format&fit=crop&w=800&q=80',
    summary:
      'Đặt trước tiện lợi trên website, không chờ đợi tại quầy và nhận ngay ưu đãi đặc quyền cho thành viên.',
    isActive: true,
  },
];

export const DEFAULT_BRAND_STORY: BrandStoryConfig = {
  cardBadge: 'TRIẾT LÝ ẨM THỰC • 料理哲学',
  cardTitle: 'Hương vị chuẩn Nhật từ nguyên liệu tươi sống chọn lọc',
  cardQuote: '“Trải nghiệm trọn vẹn chất lượng Nhật Bản cùng Hanbi Sushi.”',
  cardSignature: 'HANBI SUSHI • ARTISAN CRAFT',
  cardKanji: '匠',
  storyLabel: 'CHUYỆN NGHỀ & TÂM HUYẾT',
  storyHeading: 'Gìn giữ trọn vẹn tinh hoa ẩm thực truyền thống Nhật Bản',
  storyParagraph1:
    'Với mong muốn mang văn hoá sushi đích thực đến gần hơn với thực khách Việt, Hanbi Sushi chăm chút từ những hạt cơm dẻo vị giấm lên men thanh tao đến từng lát cá hồi, cá ngừ tươi được sơ chế chuẩn kỹ thuật sashimi mỗi ngày.',
  storyParagraph2:
    'Mỗi phần sushi mang về (Take Away) đều tuân theo quy trình đóng hộp lạnh khép kín, giữ trọn độ tươi ngon và kết cấu chuẩn vị như thưởng thức tại quầy nghệ nhân.',
  pillars: [
    {
      title: 'Nguyên vật liệu hải sản tươi sống cao cấp',
      description:
        'Cá hồi Na Uy, cá ngừ đại dương nhập mới hàng ngày, gạo Nhật dẻo thơm hòa quyện cùng giấm ủ truyền thống.',
    },
    {
      title: 'Bảo quản chuẩn nhiệt độ cho đơn Take Away',
      description:
        'Quy trình giữ lạnh chuyên dụng và khay hộp chuyên biệt bảo vệ cấu trúc hạt cơm cùng độ béo ngọt của cá.',
    },
    {
      title: 'Trải nghiệm vị giác hài hòa theo triết lý Nhật',
      description:
        'Mỗi hộp sushi bài trí cân đối theo triết lý ngũ sắc, đem lại bữa ăn tinh tế, dinh dưỡng và ngon miệng.',
    },
  ],
  craftTiles: [
    {
      imageUrl:
        'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=800&q=80',
      caption: 'Khay Maki Roll tổng hợp',
    },
    {
      imageUrl:
        'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?auto=format&fit=crop&w=800&q=80',
      caption: 'Set Nigiri hải sản đá đen',
    },
  ],
};

export const DEFAULT_PRIVACY_POLICY_CONTENT = `## 1. Các loại dữ liệu cá nhân được thu thập
- **Thông tin nhận hàng:** Họ và tên, số điện thoại liên hệ, địa chỉ giao hàng (phường/xã, quận/huyện, số nhà) và ghi chú đơn hàng.
- **Thông tin tài khoản (nếu đăng ký):** Địa chỉ email, mật khẩu được băm một chiều (bcrypt), danh sách địa chỉ lưu sẵn và lịch sử đơn hàng.
- **Dữ liệu kỹ thuật & vị trí:** Địa chỉ IP phục vụ chống spam/giới hạn tần suất truy cập; tọa độ GPS chỉ được trình duyệt yêu cầu khi bạn chủ động bấm nút định vị chi nhánh gần nhất.

## 2. Mục đích xử lý dữ liệu
- Xác nhận đơn hàng, chế biến tại chi nhánh phù hợp, tính phí vận chuyển và giao món đến đúng địa chỉ bạn yêu cầu.
- Gửi thông báo cập nhật trạng thái đơn hàng theo thời gian thực và hỗ trợ giải quyết khiếu nại, đối soát thanh toán.
- Lưu trữ chứng từ kế toán, thuế theo quy định pháp luật Việt Nam hiện hành.

## 3. Bên thứ ba tiếp cận & Thời gian lưu trữ
- Dữ liệu chỉ được chia sẻ ở mức tối thiểu cần thiết cho nhân sự vận hành nội bộ (Thu ngân, Bếp, Shipper của chi nhánh phục vụ đơn) và hạ tầng lưu trữ/thanh toán được bảo mật bằng HTTPS.
- Thông tin tài khoản và sổ địa chỉ được lưu cho đến khi bạn yêu cầu xóa tài khoản. Dữ liệu giao dịch/hóa đơn được lưu trữ theo thời hạn bắt buộc của Luật Kế toán & Luật Quản lý thuế.

## 4. Quyền của khách hàng (Chủ thể dữ liệu)
- **Quyền được biết & truy cập:** Xem lại thông tin cá nhân và lịch sử đơn hàng trong mục Tài khoản.
- **Quyền chỉnh sửa:** Tự cập nhật họ tên, số điện thoại và địa chỉ giao hàng bất kỳ lúc nào.
- **Quyền rút lại đồng ý & yêu cầu xóa dữ liệu:** Khách hàng đã đăng ký có thể tự thực hiện chức năng Xóa tài khoản & dữ liệu cá nhân ngay trong mục Tài khoản -> Hồ sơ, hoặc liên hệ Hotline/Email bên dưới đối với đơn đặt hàng vãng lai.`;

export const DEFAULT_TERMS_CONTENT = `## 1. Quy trình đặt món và xác nhận đơn hàng
- Khách hàng chọn món ăn, kiểm tra giỏ hàng, nhập đầy đủ thông tin người nhận và chọn phương thức thanh toán (Tiền mặt COD hoặc chuyển khoản VietQR).
- Hệ thống hiển thị chi tiết giá bán từng món, phí giao hàng theo khu vực và tổng số tiền thanh toán trước khi bạn xác nhận đặt hàng.
- Hợp đồng giao dịch được xác lập khi chi nhánh tiếp nhận và xác nhận đơn hàng hợp lệ.

## 2. Quy định về giá bán & chứng từ giao dịch
- Giá món ăn niêm yết trên website đã thể hiện rõ bằng Đồng Việt Nam (VNĐ). Phí giao hàng (nếu có) được tính tự động theo khoảng cách / khu vực trước khi xác nhận đơn.
- Khách hàng có nhu cầu xuất hóa đơn điện tử vui lòng ghi chú thông tin (tên đơn vị, mã số thuế, email nhận hóa đơn) ngay tại mục ghi chú đơn hàng hoặc liên hệ Hotline trong ngày giao dịch.

## 3. Quyền và nghĩa vụ của các bên
- **Trách nhiệm của cửa hàng:** Đảm bảo món ăn chế biến tươi mới trong ngày, tuân thủ điều kiện vệ sinh an toàn thực phẩm, đóng gói đúng quy chuẩn và giao đúng món đã xác nhận.
- **Trách nhiệm của khách hàng:** Cung cấp chính xác số điện thoại và địa chỉ nhận hàng; kiểm tra tình trạng hộp món ngay khi nhận từ Shipper.`;

export const DEFAULT_POLICIES_CONTENT = `## 1. Chính sách vận chuyển & giao nhận
- Đơn hàng được điều phối tới chi nhánh gần khu vực nhận hàng để đảm bảo thời gian giao nhanh và giữ nguyên chất lượng, độ tươi ngon của món ăn.
- Thời gian nhận đơn giao hàng trong ngày theo khung giờ hoạt động hiển thị tại chân trang.
- Phí giao hàng được tính công khai dựa trên bảng phí khu vực (Phường/Xã) tại bước Thanh toán.

## 2. Chính sách thanh toán
- **Thanh toán khi nhận hàng (COD):** Khách hàng thanh toán tiền mặt trực tiếp cho Shipper khi nhận món.
- **Chuyển khoản ngân hàng (VietQR):** Quét mã QR hiển thị theo đúng số tiền và mã đơn hàng. Đơn chuyển khoản được ưu tiên xác nhận và chuyển bếp chế biến ngay sau khi hệ thống đối soát thanh toán thành công.

## 3. Chính sách hủy đơn, đổi trả & hoàn tiền
- **Hủy đơn trước khi chế biến:** Khách hàng có thể tự hủy đơn trên trang Tra cứu đơn hàng khi đơn đang ở trạng thái Chờ xác nhận (PENDING).
- **Khi bếp đã tiếp nhận chế biến:** Do đặc thù thực phẩm chế biến theo đơn, đơn hàng đã chuyển sang chế biến sẽ không thể hủy ngang, trừ trường hợp giao nhầm món, thiếu món hoặc chất lượng không đảm bảo.
- **Xử lý sự cố & hoàn tiền:** Nếu món ăn bị hư hỏng do vận chuyển hoặc giao sai, vui lòng chụp ảnh/quay video khi nhận hàng và gọi ngay Hotline để được bù món miễn phí hoặc hoàn tiền trong vòng 24 giờ.`;

export const DEFAULT_FOOTER_CONFIG: Required<FooterConfig> = {
  patternPreset: 'seigaiha',
  customBgImageUrl: '',
  bgColor: '#0b0e14',
  overlayOpacity: 82,
  patternOpacity: 16,
  brandDescription:
    'Hệ thống sushi tươi ngon chuẩn vị Nhật Bản. Đặt trực tuyến, đóng hộp giữ lạnh chuyên dụng và giao hàng tận nơi nhanh chóng tại TP.HCM.',
  openingDays: 'Thứ Hai - Chủ Nhật',
  openingHours: '10:00 - 22:00 hàng ngày',
  closingNote: '(Nhận đơn giao hàng đến 21:30)',
  addressNote: 'Giao hàng tận nơi tại các chi nhánh khu vực TP. Hồ Chí Minh',
  copyrightText: '© 2026 HANBI SUSHI Platform. All rights reserved.',
  facebookUrl: '',
  zaloUrl: '',
  tiktokUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
  businessName: '',
  taxCode: '',
  businessAddress: '',
  foodSafetyCert: '',
  legalEmail: '',
  privacyPolicyContent: DEFAULT_PRIVACY_POLICY_CONTENT,
  termsContent: DEFAULT_TERMS_CONTENT,
  policiesContent: DEFAULT_POLICIES_CONTENT,
};

export const DEFAULT_STORE_BACKGROUND_CONFIG: Required<StoreBackgroundConfig> = {
  patternPreset: 'none',
  customBgImageUrl: '',
  imageSizing: 'cover',
  overlayOpacity: 88,
  blurPx: 0,
  patternOpacity: 14,
  scope: 'home_menu',
};

export const DEFAULT_BRANDING_CONFIG: Required<StoreBrandingConfig> = {
  faviconUrl: '',
  ogImageUrl: '',
  siteName: 'Hanbi Sushi',
  siteTitle: 'Hanbi Sushi | Thưởng Thức Sushi Nhật Bản Chuẩn Vị',
  siteDescription:
    'Đặt món sushi trực tuyến mang đi (Take Away) nhanh chóng, tiện lợi và tươi ngon mỗi ngày',
  keywords: 'sushi, sashimi, hanbi sushi, đặt sushi online, ẩm thực nhật bản',
};

export const STORE_BG_SCOPE_OPTIONS: Array<{
  id: 'home_menu' | 'home' | 'all';
  label: string;
  desc: string;
}> = [
  {
    id: 'home_menu',
    label: 'Các trang chính (Khuyên dùng)',
    desc: 'Áp dụng xuyên suốt Trang chủ, Thực đơn, Tra cứu đơn & Giỏ hàng; giữ trang Thanh toán tối giản dễ điền thông tin.',
  },
  {
    id: 'home',
    label: 'Chỉ Trang chủ',
    desc: 'Chỉ hiển thị làm nền trên Trang chủ cửa hàng.',
  },
  {
    id: 'all',
    label: 'Toàn bộ cửa hàng',
    desc: 'Áp dụng xuyên suốt mọi trang (trừ màn hình Đăng nhập/Đăng ký).',
  },
];

export function resolveBrandStoryConfig(
  customBrandStory: BrandStoryConfig | null,
  config?: StoreConfig | null,
): BrandStoryConfig {
  if (customBrandStory !== null) {
    return customBrandStory;
  }
  if (
    config?.brandStory &&
    typeof config.brandStory === 'object' &&
    Array.isArray(config.brandStory.pillars)
  ) {
    return {
      ...DEFAULT_BRAND_STORY,
      ...config.brandStory,
      pillars:
        config.brandStory.pillars.length > 0
          ? config.brandStory.pillars
          : DEFAULT_BRAND_STORY.pillars,
      craftTiles:
        Array.isArray(config.brandStory.craftTiles) &&
        config.brandStory.craftTiles.length > 0
          ? config.brandStory.craftTiles
          : DEFAULT_BRAND_STORY.craftTiles,
    };
  }
  return DEFAULT_BRAND_STORY;
}

export function resolveFooterConfig(
  customFooter: FooterConfig | null,
  config?: StoreConfig | null,
): Required<FooterConfig> {
  if (customFooter !== null) {
    return { ...DEFAULT_FOOTER_CONFIG, ...customFooter };
  }
  if (config?.footerConfig && typeof config.footerConfig === 'object') {
    return {
      patternPreset:
        config.footerConfig.patternPreset ||
        DEFAULT_FOOTER_CONFIG.patternPreset,
      customBgImageUrl:
        config.footerConfig.customBgImageUrl ??
        DEFAULT_FOOTER_CONFIG.customBgImageUrl,
      bgColor: config.footerConfig.bgColor || DEFAULT_FOOTER_CONFIG.bgColor,
      overlayOpacity:
        typeof config.footerConfig.overlayOpacity === 'number'
          ? config.footerConfig.overlayOpacity
          : DEFAULT_FOOTER_CONFIG.overlayOpacity,
      patternOpacity:
        typeof config.footerConfig.patternOpacity === 'number'
          ? config.footerConfig.patternOpacity
          : DEFAULT_FOOTER_CONFIG.patternOpacity,
      brandDescription:
        config.footerConfig.brandDescription ||
        DEFAULT_FOOTER_CONFIG.brandDescription,
      openingDays:
        config.footerConfig.openingDays || DEFAULT_FOOTER_CONFIG.openingDays,
      openingHours:
        config.footerConfig.openingHours || DEFAULT_FOOTER_CONFIG.openingHours,
      closingNote:
        config.footerConfig.closingNote || DEFAULT_FOOTER_CONFIG.closingNote,
      addressNote:
        config.footerConfig.addressNote || DEFAULT_FOOTER_CONFIG.addressNote,
      copyrightText:
        config.footerConfig.copyrightText ||
        DEFAULT_FOOTER_CONFIG.copyrightText,
      facebookUrl: config.footerConfig.facebookUrl ?? '',
      zaloUrl: config.footerConfig.zaloUrl ?? '',
      tiktokUrl: config.footerConfig.tiktokUrl ?? '',
      instagramUrl: config.footerConfig.instagramUrl ?? '',
      youtubeUrl: config.footerConfig.youtubeUrl ?? '',
      businessName: config.footerConfig.businessName ?? '',
      taxCode: config.footerConfig.taxCode ?? '',
      businessAddress: config.footerConfig.businessAddress ?? '',
      foodSafetyCert: config.footerConfig.foodSafetyCert ?? '',
      legalEmail: config.footerConfig.legalEmail ?? '',
      privacyPolicyContent:
        config.footerConfig.privacyPolicyContent?.trim() ||
        DEFAULT_FOOTER_CONFIG.privacyPolicyContent,
      termsContent:
        config.footerConfig.termsContent?.trim() ||
        DEFAULT_FOOTER_CONFIG.termsContent,
      policiesContent:
        config.footerConfig.policiesContent?.trim() ||
        DEFAULT_FOOTER_CONFIG.policiesContent,
    };
  }
  return DEFAULT_FOOTER_CONFIG;
}

export function resolveStoreBackgroundConfig(
  customStoreBg: StoreBackgroundConfig | null,
  config?: StoreConfig | null,
): Required<StoreBackgroundConfig> {
  if (customStoreBg !== null) {
    return { ...DEFAULT_STORE_BACKGROUND_CONFIG, ...customStoreBg };
  }
  if (config?.backgroundConfig && typeof config.backgroundConfig === 'object') {
    return {
      patternPreset:
        config.backgroundConfig.patternPreset ||
        DEFAULT_STORE_BACKGROUND_CONFIG.patternPreset,
      customBgImageUrl:
        config.backgroundConfig.customBgImageUrl ??
        DEFAULT_STORE_BACKGROUND_CONFIG.customBgImageUrl,
      imageSizing:
        config.backgroundConfig.imageSizing === 'repeat'
          ? 'repeat'
          : DEFAULT_STORE_BACKGROUND_CONFIG.imageSizing,
      overlayOpacity:
        typeof config.backgroundConfig.overlayOpacity === 'number'
          ? config.backgroundConfig.overlayOpacity
          : DEFAULT_STORE_BACKGROUND_CONFIG.overlayOpacity,
      blurPx:
        typeof config.backgroundConfig.blurPx === 'number'
          ? config.backgroundConfig.blurPx
          : DEFAULT_STORE_BACKGROUND_CONFIG.blurPx,
      patternOpacity:
        typeof config.backgroundConfig.patternOpacity === 'number'
          ? config.backgroundConfig.patternOpacity
          : DEFAULT_STORE_BACKGROUND_CONFIG.patternOpacity,
      scope:
        config.backgroundConfig.scope === 'home' ||
        config.backgroundConfig.scope === 'all'
          ? config.backgroundConfig.scope
          : DEFAULT_STORE_BACKGROUND_CONFIG.scope,
    };
  }
  return DEFAULT_STORE_BACKGROUND_CONFIG;
}

export function resolveBrandingConfig(
  customBranding: StoreBrandingConfig | null,
  config?: StoreConfig | null,
): Required<StoreBrandingConfig> {
  if (customBranding !== null) {
    return { ...DEFAULT_BRANDING_CONFIG, ...customBranding };
  }
  if (config?.brandingConfig && typeof config.brandingConfig === 'object') {
    return {
      faviconUrl:
        config.brandingConfig.faviconUrl ?? DEFAULT_BRANDING_CONFIG.faviconUrl,
      ogImageUrl:
        config.brandingConfig.ogImageUrl ?? DEFAULT_BRANDING_CONFIG.ogImageUrl,
      siteName:
        config.brandingConfig.siteName?.trim() ||
        DEFAULT_BRANDING_CONFIG.siteName,
      siteTitle:
        config.brandingConfig.siteTitle?.trim() ||
        DEFAULT_BRANDING_CONFIG.siteTitle,
      siteDescription:
        config.brandingConfig.siteDescription?.trim() ||
        DEFAULT_BRANDING_CONFIG.siteDescription,
      keywords:
        config.brandingConfig.keywords?.trim() ||
        DEFAULT_BRANDING_CONFIG.keywords,
    };
  }
  return DEFAULT_BRANDING_CONFIG;
}
