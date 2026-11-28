'use client';

import React, { useState } from 'react';
import { X, Building2, MapPin, Phone, Mail, Globe, MessageSquare, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';

interface AddCompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompanyAdded: () => void;
}

export default function AddCompanyModal({ isOpen, onClose, onCompanyAdded }: AddCompanyModalProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    logo: '🏢',
    industry: 'حديد وصلب وصناعات ثقيلة',
    city: 'السويس',
    district: 'منطقة عتاقة الصناعية',
    address: '',
    phone: '',
    whatsapp: '',
    email: '',
    website: '',
    description: '',
    employeesCount: '+50 موظف',
    foundedYear: '2010',
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'فشل إضافة الشركة');

      setSuccess(true);
      setTimeout(() => {
        onCompanyAdded();
        onClose();
        setSuccess(false);
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء حفظ بيانات الشركة');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#FAF8F5] dark:bg-[#1B231F] rounded-3xl p-6 sm:p-8 border border-stone-200 dark:border-[#2C3831] shadow-2xl my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 left-5 p-2 rounded-full text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-200/50 dark:hover:bg-[#25322B] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <span className="text-xs font-bold text-[#2E5E44] dark:text-[#82C3A3] bg-[#EEF5F1] dark:bg-[#1A2820] px-3 py-1 rounded-full border border-[#CCE0D5] dark:border-[#2E4738]">
            أصحاب المصانع والمؤسسات 🏢
          </span>
          <h2 className="text-2xl font-black text-stone-900 dark:text-[#E4EBE7] mt-2">
            إضافة شركة أو مصنع إلى دليل السويس
          </h2>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
            سجّل بيانات شركتك الكاملة لتظهر فوراً في نتائج البحث ولتسهيل استقبال الكفاءات والتواصل المباشر
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-2xl bg-[#FDF2F0] dark:bg-[#2C1917] border border-[#F2D1CB] dark:border-[#4A2521] text-xs text-[#B34535] dark:text-[#E89284] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="py-12 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#EEF5F1] dark:bg-[#1A2820] flex items-center justify-center text-[#2E7D59] dark:text-[#82C3A3] mb-4 animate-bounce">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-black text-stone-900 dark:text-white mb-2">
              تم تسجيل الشركة بنجاح!
            </h3>
            <p className="text-xs text-stone-500">
              أصبحت شركتك الآن مدرجة في دليل شركات السويس ومحرك البحث الذكي.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            
            {/* Names */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  اسم الشركة بالعربية *
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: شركة السويس للتصنيع المتطور"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-[#2C3831] bg-white dark:bg-[#131916] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3A604D]/50"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  الاسم بالإنجليزية (اختياري)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Suez Advanced Manufacturing Co."
                  value={formData.nameEn}
                  onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-[#2C3831] bg-white dark:bg-[#131916] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3A604D]/50"
                />
              </div>
            </div>

            {/* Industry & Logo */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  القطاع / الصناعة *
                </label>
                <select
                  value={formData.industry}
                  onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-[#2C3831] bg-white dark:bg-[#131916] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3A604D]/50 font-medium"
                >
                  <option value="حديد وصلب وصناعات ثقيلة">حديد وصلب وصناعات ثقيلة</option>
                  <option value="موانئ ولوجستيات ونقل بحري">موانئ ولوجستيات ونقل بحري</option>
                  <option value="بترول وطاقة وتخزين نفط">بترول وطاقة وتخزين نفط</option>
                  <option value="بتروكيماويات وأسمدة">بتروكيماويات وأسمدة</option>
                  <option value="سيراميك وبورسلين ومواد بناء">سيراميك وبورسلين ومواد بناء</option>
                  <option value="رعاية صحية ومستشفيات">رعاية صحية ومستشفيات</option>
                  <option value="سياحة وفنادق وضيافة">سياحة وفنادق وضيافة</option>
                  <option value="تجارة وتجزئة وسلاسل إمداد">تجارة وتجزئة وسلاسل إمداد</option>
                  <option value="برمجة وتكنولوجيا المعلومات">برمجة وتكنولوجيا المعلومات</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  أيقونة / شعار الشركة (Emoji أو رمز)
                </label>
                <input
                  type="text"
                  placeholder="مثال: 🏗️ أو 🚢 أو 🏢"
                  value={formData.logo}
                  onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-[#2C3831] bg-white dark:bg-[#131916] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3A604D]/50"
                />
              </div>
            </div>

            {/* District & Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  الحي / المنطقة بالسويس *
                </label>
                <select
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-[#2C3831] bg-white dark:bg-[#131916] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3A604D]/50 font-medium"
                >
                  <option value="منطقة عتاقة الصناعية">منطقة عتاقة الصناعية</option>
                  <option value="العين السخنة">العين السخنة وميناء السخنة</option>
                  <option value="بور توفيق">بور توفيق وهيئة القناة</option>
                  <option value="حي فيصل">حي فيصل ومجمع السويس الطبي</option>
                  <option value="حي الأربعين">حي الأربعين</option>
                  <option value="حي السويس - الزيتيات">حي السويس والزيتيات</option>
                  <option value="حي الجناين">حي الجناين</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  العنوان التفصيلي بالسويس
                </label>
                <input
                  type="text"
                  placeholder="مثال: القطعة 14، مجمع الصناعات، عتاقة"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-[#2C3831] bg-white dark:bg-[#131916] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3A604D]/50"
                />
              </div>
            </div>

            {/* Contacts */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  واتساب التوظيف *
                </label>
                <input
                  type="text"
                  required
                  placeholder="2010XXXXXXXX"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-[#2C3831] bg-white dark:bg-[#131916] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3A604D]/50"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  إيميل الـ HR *
                </label>
                <input
                  type="email"
                  required
                  placeholder="hr@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-[#2C3831] bg-white dark:bg-[#131916] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3A604D]/50"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  رقم الهاتف (أرضي أو محمول)
                </label>
                <input
                  type="text"
                  placeholder="0623XXXXXX"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-[#2C3831] bg-white dark:bg-[#131916] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3A604D]/50"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                نبذة تعريفية عن الشركة ونشاطها بالسويس
              </label>
              <textarea
                rows={3}
                placeholder="اكتب نبذة عن تأسيس الشركة ومنتجاتها أو خدماتها ومميزات العمل بها..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-[#2C3831] bg-white dark:bg-[#131916] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3A604D]/50"
              />
            </div>

            {/* Submit button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-2xl bg-[#3A604D] hover:bg-[#47735D] active:scale-98 text-white font-black text-sm shadow-md shadow-[#3A604D]/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <span>جاري حفظ الشركة...</span>
                ) : (
                  <>
                    <Building2 className="w-4 h-4" />
                    <span>تأكيد وإدراج الشركة بالدليل</span>
                  </>
                )}
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
}
