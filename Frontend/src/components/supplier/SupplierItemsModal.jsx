import { useEffect, useState, useMemo } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import Select from 'react-select';
import skuService from '../../services/skuService';

export default function SupplierItemsModal({ show, supplierCode, currentItems, saving, onSave, onClose }) {
  const { user } = useAuth();
  const userName = user?.userName || 'SYSTEM';

  /* ── All available SKUs for "Add" dropdown ── */
  const [skuOptions, setSkuOptions] = useState([]);
  const [loadingSkus, setLoadingSkus] = useState(false);

  /* ── Local working list of supplier-linked items ── */
  const [items, setItems] = useState([]);

  /* ── Add-SKU selection ── */
  const [selectedSku, setSelectedSku] = useState(null);

  /* ── Search filter over linked items ── */
  const [searchText, setSearchText] = useState('');

  /* ── Initialise from props ── */
  useEffect(() => {
    if (!show) return;
    loadSkus();
    setItems(
      (currentItems || []).map((i) => ({
        skuCode: i.skuCode,
        skuDescription: i.skuDescription || '',
        skuModel: i.skuModel || '',
        isActive: i.isActive,
        isNew: false,
      }))
    );
    setSearchText('');
    setSelectedSku(null);
  }, [show, currentItems]);

  const loadSkus = async () => {
    setLoadingSkus(true);
    try {
      const raw = await skuService.getAll(true); // active SKUs only
      const data = Array.isArray(raw) ? raw : raw.$values || [];
      setSkuOptions(
        data.map((s) => ({
          value: s.skuCode,
          label: `${s.skuCode} — ${s.skuDescription}`,
          description: s.skuDescription,
          model: s.skuModel || '',
        }))
      );
    } catch {
      setSkuOptions([]);
    }
    setLoadingSkus(false);
  };

  /* ── Add a SKU to the list ── */
  const handleAddSku = () => {
    if (!selectedSku) return;

    const existing = items.find(
      (i) => i.skuCode.toUpperCase() === selectedSku.value.toUpperCase()
    );

    if (existing) {
      if (!existing.isActive) {
        // Reactivate
        setItems((prev) =>
          prev.map((i) =>
            i.skuCode.toUpperCase() === selectedSku.value.toUpperCase()
              ? { ...i, isActive: true }
              : i
          )
        );
        toast.info(`${selectedSku.value} reactivated`);
      } else {
        toast.warn(`${selectedSku.value} is already linked and active`);
      }
    } else {
      setItems((prev) => [
        ...prev,
        {
          skuCode: selectedSku.value,
          skuDescription: selectedSku.description,
          skuModel: selectedSku.model,
          isActive: true,
          isNew: true,
        },
      ]);
    }
    setSelectedSku(null);
  };

  /* ── Toggle active / inactive ── */
  const handleToggle = (skuCode) => {
    setItems((prev) =>
      prev.map((i) => (i.skuCode === skuCode ? { ...i, isActive: !i.isActive } : i))
    );
  };

  /* ── Remove newly-added items that haven't been saved ── */
  const handleRemove = (skuCode) => {
    setItems((prev) => prev.filter((i) => i.skuCode !== skuCode));
  };

  /* ── Save handler — sends only active SKU codes ── */
  const handleSave = () => {
    const activeSkuCodes = items.filter((i) => i.isActive).map((i) => i.skuCode);
    onSave(activeSkuCodes);
  };

  /* ── Dropdown options: exclude already-linked SKUs ── */
  const linkedCodes = useMemo(
    () => new Set(items.map((i) => i.skuCode.toUpperCase())),
    [items]
  );
  const availableOptions = useMemo(
    () => skuOptions.filter((o) => !linkedCodes.has(o.value.toUpperCase())),
    [skuOptions, linkedCodes]
  );

  /* ── Filter linked items by search text ── */
  const filteredItems = useMemo(() => {
    if (!searchText) return items;
    const q = searchText.toLowerCase();
    return items.filter(
      (i) =>
        i.skuCode.toLowerCase().includes(q) ||
        (i.skuDescription || '').toLowerCase().includes(q) ||
        (i.skuModel || '').toLowerCase().includes(q)
    );
  }, [items, searchText]);

  /* ── Stats ── */
  const activeCount = items.filter((i) => i.isActive).length;
  const inactiveCount = items.filter((i) => !i.isActive).length;
  const newCount = items.filter((i) => i.isNew).length;

  if (!show) return null;

  return (
    <>
      <div className="erp-modal-backdrop" onClick={onClose}></div>
      <div className="erp-modal xl">
        {/* ── Header ── */}
        <div className="erp-modal-header">
          <h5>
            <i className="bi bi-box-seam"></i>
            Manage Supplier SKUs — {supplierCode}
          </h5>
          <button className="erp-modal-close" onClick={onClose}>
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        {/* ── Body ── */}
        <div className="erp-modal-body" style={{ maxHeight: '70vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* ── Add SKU Section ── */}
          <div style={{
            background: 'var(--bg-secondary, #f8f9fb)',
            borderRadius: 10,
            padding: '14px 18px',
            border: '1px solid var(--border-light, #e5e7eb)',
          }}>
            <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 10, color: 'var(--text-primary)' }}>
              <i className="bi bi-plus-circle" style={{ marginRight: 6 }}></i>
              Add SKU to Supplier
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
              <div style={{ flex: 1 }}>
                <Select
                  classNamePrefix="react-select"
                  isLoading={loadingSkus}
                  options={availableOptions}
                  value={selectedSku}
                  onChange={(val) => setSelectedSku(val)}
                  placeholder="Search and select a SKU to add…"
                  isClearable
                  noOptionsMessage={() => loadingSkus ? 'Loading…' : 'No more SKUs available'}
                  styles={{
                    control: (b) => ({ ...b, minHeight: 40 }),
                    menu: (b) => ({ ...b, zIndex: 9999 }),
                  }}
                />
              </div>
              <button
                className="btn-primary-erp"
                onClick={handleAddSku}
                disabled={!selectedSku}
                style={{ minWidth: 100, height: 40 }}
              >
                <i className="bi bi-plus-lg"></i> Add
              </button>
            </div>
          </div>

          {/* ── Toolbar: Search + Stats ── */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div className="search-box" style={{ maxWidth: 320 }}>
              <i className="bi bi-search search-icon"></i>
              <input
                type="text"
                placeholder="Search linked SKUs…"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
              {searchText && (
                <button className="search-clear" onClick={() => setSearchText('')}>
                  <i className="bi bi-x-lg"></i>
                </button>
              )}
            </div>
            <div style={{ display: 'flex', gap: 14, fontSize: '0.82rem' }}>
              <span style={{ color: 'var(--success, #22c55e)', fontWeight: 600 }}>
                <i className="bi bi-check-circle-fill" style={{ marginRight: 4 }}></i>
                {activeCount} Active
              </span>
              <span style={{ color: 'var(--danger, #ef4444)', fontWeight: 600 }}>
                <i className="bi bi-x-circle-fill" style={{ marginRight: 4 }}></i>
                {inactiveCount} Inactive
              </span>
              {newCount > 0 && (
                <span style={{ color: 'var(--info, #3b82f6)', fontWeight: 600 }}>
                  <i className="bi bi-star-fill" style={{ marginRight: 4 }}></i>
                  {newCount} New
                </span>
              )}
            </div>
          </div>

          {/* ── Items Table ── */}
          <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
            {filteredItems.length === 0 ? (
              <div className="empty-state" style={{ padding: '32px 0' }}>
                <div className="empty-state-icon">
                  <i className="bi bi-box-seam"></i>
                </div>
                <h4>{items.length === 0 ? 'No SKUs linked' : 'No matching SKUs'}</h4>
                <p>
                  {items.length === 0
                    ? 'Use the search above to add SKUs to this supplier.'
                    : 'Try a different search term.'}
                </p>
              </div>
            ) : (
              <div className="table-card" style={{ margin: 0 }}>
                <table className="table" style={{ fontSize: '0.83rem' }}>
                  <thead>
                    <tr>
                      <th style={{ width: 42 }}>#</th>
                      <th>SKU Code</th>
                      <th>Description</th>
                      <th>Model</th>
                      <th style={{ textAlign: 'center', width: 90 }}>Status</th>
                      <th style={{ textAlign: 'center', width: 120 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item, idx) => (
                      <tr key={item.skuCode} style={{ opacity: item.isActive ? 1 : 0.55 }}>
                        <td style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{idx + 1}</td>
                        <td className="sku-code-cell">
                          {item.skuCode}
                          {item.isNew && (
                            <span style={{
                              marginLeft: 6,
                              padding: '1px 6px',
                              borderRadius: 4,
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              background: 'var(--info-bg, #eff6ff)',
                              color: 'var(--info, #3b82f6)',
                            }}>
                              NEW
                            </span>
                          )}
                        </td>
                        <td>{item.skuDescription || '—'}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{item.skuModel || '—'}</td>
                        <td style={{ textAlign: 'center' }}>
                          <span className={'status-badge ' + (item.isActive ? 'active' : 'inactive')}>
                            <span className="dot"></span>
                            {item.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <div className="action-btn-group" style={{ justifyContent: 'center' }}>
                            <button
                              className={'action-btn ' + (item.isActive ? 'toggle-off' : 'toggle-on')}
                              title={item.isActive ? 'Deactivate' : 'Activate'}
                              onClick={() => handleToggle(item.skuCode)}
                            >
                              <i className={'bi ' + (item.isActive ? 'bi-toggle2-on' : 'bi-toggle2-off')}></i>
                            </button>
                            {item.isNew && (
                              <button
                                className="action-btn"
                                title="Remove"
                                onClick={() => handleRemove(item.skuCode)}
                                style={{ color: 'var(--danger)' }}
                              >
                                <i className="bi bi-trash3"></i>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="erp-modal-footer">
          <div style={{ flex: 1, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <i className="bi bi-info-circle" style={{ marginRight: 6 }}></i>
            {items.length} total SKU{items.length !== 1 && 's'} &bull; {activeCount} will be active after save
          </div>
          <button className="btn-secondary-erp" onClick={onClose} disabled={saving}>
            <i className="bi bi-x"></i> Cancel
          </button>
          <button className="btn-primary-erp" onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Saving…
              </>
            ) : (
              <>
                <i className="bi bi-check-lg"></i> Save Changes
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
