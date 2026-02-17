import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import customerService from '../../services/customerService';

const EMPTY = {
  customerCode: '',
  customerName: '',
  address1: '',
  address2: '',
  town: '',
  telephoneNo: '',
  mobileNo: '',
  emailAddress: '',
  isTax: false,
  taxNo: '',
  loyaltyType: '',
  loyaltyCardNo: '',
  registeredDate: '',
  totalPoints: 0,
  redeemPoints: 0,
  expiredPoints: 0,
};

export default function CustomerFormModal({ show, customer, onClose, onSuccess }) {
  const { user } = useAuth();
  const userName = user?.userName || 'SYSTEM';
  const isEdit = !!customer;
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (customer) {
      setForm({
        customerCode: customer.customerCode || '',
        customerName: customer.customerName || '',
        address1: customer.address1 || '',
        address2: customer.address2 || '',
        town: customer.town || '',
        telephoneNo: customer.telephoneNo || '',
        mobileNo: customer.mobileNo || '',
        emailAddress: customer.emailAddress || '',
        isTax: customer.isTax || false,
        taxNo: customer.taxNo || '',
        loyaltyType: customer.loyaltyType || '',
        loyaltyCardNo: customer.loyaltyCardNo || '',
        registeredDate: customer.registeredDate
          ? new Date(customer.registeredDate).toISOString().split('T')[0]
          : '',
        totalPoints: customer.totalPoints || 0,
        redeemPoints: customer.redeemPoints || 0,
        expiredPoints: customer.expiredPoints || 0,
      });
    } else {
      setForm({ ...EMPTY, registeredDate: new Date().toISOString().split('T')[0] });
    }
  }, [customer]);

  if (!show) return null;

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerCode.trim() || !form.customerName.trim() || !form.address1.trim()) {
      toast.warn('Customer Code, Name, and Address 1 are required');
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        await customerService.updateByCode(customer.customerCode, {
          customerName: form.customerName,
          address1: form.address1,
          address2: form.address2 || null,
          town: form.town || null,
          telephoneNo: form.telephoneNo || null,
          mobileNo: form.mobileNo || null,
          emailAddress: form.emailAddress || null,
          isTax: form.isTax,
          taxNo: form.taxNo || null,
          isActive: customer.isActive,
          loyaltyType: form.loyaltyType || null,
          loyaltyCardNo: form.loyaltyCardNo || null,
          registeredDate: form.registeredDate ? new Date(form.registeredDate).toISOString() : null,
          totalPoints: Number(form.totalPoints),
          redeemPoints: Number(form.redeemPoints),
          expiredPoints: Number(form.expiredPoints),
          modifyBy: userName,
        });
        toast.success(`Customer ${customer.customerCode} updated successfully`);
      } else {
        await customerService.create({
          customerCode: form.customerCode.trim().toUpperCase(),
          customerName: form.customerName,
          address1: form.address1,
          address2: form.address2 || null,
          town: form.town || null,
          telephoneNo: form.telephoneNo || null,
          mobileNo: form.mobileNo || null,
          emailAddress: form.emailAddress || null,
          isTax: form.isTax,
          taxNo: form.taxNo || null,
          isActive: true,
          loyaltyType: form.loyaltyType || null,
          loyaltyCardNo: form.loyaltyCardNo || null,
          registeredDate: form.registeredDate ? new Date(form.registeredDate).toISOString() : null,
          totalPoints: Number(form.totalPoints),
          redeemPoints: Number(form.redeemPoints),
          expiredPoints: Number(form.expiredPoints),
          createdBy: userName,
        });
        toast.success('Customer created successfully');
      }
      onSuccess();
    } catch (err) {
      const msg = err.message || err.response?.data?.message || 'Failed to save customer';
      toast.error(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal xl" style={{ maxWidth: 800 }}>
        <div className="erp-modal-header">
          <h5>
            <i className={isEdit ? 'bi bi-pencil-square' : 'bi bi-person-plus'}></i>
            {isEdit ? `Edit Customer — ${customer.customerCode}` : 'Register New Customer'}
          </h5>
          <button className="erp-modal-close" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="erp-modal-body">
            {/* Basic Info */}
            <div className="form-section-title" style={{ marginBottom: 12 }}>
              <i className="bi bi-person" style={{ marginRight: 6 }}></i>
              Basic Information
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 16 }}>
              <div>
                <label className="form-label">Customer Code *</label>
                <input type="text" className="form-control" maxLength={30}
                  value={form.customerCode} onChange={(e) => handleChange('customerCode', e.target.value)}
                  disabled={isEdit} required />
              </div>
              <div>
                <label className="form-label">Customer Name *</label>
                <input type="text" className="form-control" maxLength={150}
                  value={form.customerName} onChange={(e) => handleChange('customerName', e.target.value)} required />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 16 }}>
              <div>
                <label className="form-label">Address Line 1 *</label>
                <input type="text" className="form-control" maxLength={150}
                  value={form.address1} onChange={(e) => handleChange('address1', e.target.value)} required />
              </div>
              <div>
                <label className="form-label">Address Line 2</label>
                <input type="text" className="form-control" maxLength={150}
                  value={form.address2} onChange={(e) => handleChange('address2', e.target.value)} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 16 }}>
              <div>
                <label className="form-label">Town</label>
                <input type="text" className="form-control" maxLength={80}
                  value={form.town} onChange={(e) => handleChange('town', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Telephone</label>
                <input type="text" className="form-control" maxLength={20}
                  value={form.telephoneNo} onChange={(e) => handleChange('telephoneNo', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Mobile</label>
                <input type="text" className="form-control" maxLength={20}
                  value={form.mobileNo} onChange={(e) => handleChange('mobileNo', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Email</label>
                <input type="email" className="form-control" maxLength={120}
                  value={form.emailAddress} onChange={(e) => handleChange('emailAddress', e.target.value)} />
              </div>
            </div>

            {/* Tax */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 24 }}>
                <input type="checkbox" id="isTax" checked={form.isTax}
                  onChange={(e) => handleChange('isTax', e.target.checked)} />
                <label htmlFor="isTax" className="form-label" style={{ margin: 0 }}>Tax Registered</label>
              </div>
              {form.isTax && (
                <div>
                  <label className="form-label">Tax No</label>
                  <input type="text" className="form-control" maxLength={30}
                    value={form.taxNo} onChange={(e) => handleChange('taxNo', e.target.value)} />
                </div>
              )}
            </div>

            {/* Loyalty Section */}
            <div className="form-section-title" style={{ marginTop: 8, marginBottom: 12 }}>
              <i className="bi bi-star" style={{ marginRight: 6 }}></i>
              Loyalty Information
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 16 }}>
              <div>
                <label className="form-label">Loyalty Type</label>
                <select className="form-control" value={form.loyaltyType}
                  onChange={(e) => handleChange('loyaltyType', e.target.value)}>
                  <option value="">— None —</option>
                  <option value="GOLD">GOLD</option>
                  <option value="SILVER">SILVER</option>
                  <option value="PLATINUM">PLATINUM</option>
                  <option value="STANDARD">STANDARD</option>
                </select>
              </div>
              <div>
                <label className="form-label">Loyalty Card No</label>
                <input type="text" className="form-control" maxLength={30}
                  value={form.loyaltyCardNo} onChange={(e) => handleChange('loyaltyCardNo', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Registered Date</label>
                <input type="date" className="form-control"
                  value={form.registeredDate}
                  readOnly
                  style={{ background: '#f1f5f9', cursor: 'not-allowed' }} />
              </div>
            </div>

            {isEdit && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
                <div>
                  <label className="form-label">Total Points</label>
                  <input type="number" className="form-control"
                    value={form.totalPoints} readOnly
                    style={{ background: '#f1f5f9', cursor: 'not-allowed' }} />
                </div>
                <div>
                  <label className="form-label">Redeemed Points</label>
                  <input type="number" className="form-control"
                    value={form.redeemPoints} readOnly
                    style={{ background: '#f1f5f9', cursor: 'not-allowed' }} />
                </div>
                <div>
                  <label className="form-label">Expired Points</label>
                  <input type="number" className="form-control"
                    value={form.expiredPoints} readOnly
                    style={{ background: '#f1f5f9', cursor: 'not-allowed' }} />
                </div>
              </div>
            )}
          </div>

          <div className="erp-modal-footer">
            <button type="button" className="btn-secondary-erp" onClick={onClose}>
              <i className="bi bi-x"></i> Cancel
            </button>
            <button type="submit" className="btn-primary-erp" disabled={saving}>
              {saving ? (
                <><div className="spinner" style={{ width: 16, height: 16, marginRight: 6 }}></div>Saving…</>
              ) : (
                <><i className="bi bi-check-lg"></i> {isEdit ? 'Update Customer' : 'Register Customer'}</>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
