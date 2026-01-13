import React, { useState, useEffect, useRef } from "react";
import {
  BaseServiceTag,
  ChildServiceTag,
  serviceApi,
} from "../../services/api";

interface ServiceTagSelectorProps {
  selectedBaseTagId?: string;
  selectedChildTagId?: string;
  onChange: (baseTagId: string | undefined, childTagId: string | undefined) => void;
}

const ServiceTagSelector: React.FC<ServiceTagSelectorProps> = ({
  selectedBaseTagId: propBaseTagId,
  selectedChildTagId: propChildTagId,
  onChange,
}) => {
  const [baseTags, setBaseTags] = useState<BaseServiceTag[]>([]);
  const [selectedBaseTagId, setSelectedBaseTagId] = useState(propBaseTagId || "");
  const [availableChildTags, setAvailableChildTags] = useState<
    ChildServiceTag[]
  >([]);
  const [allChildTags, setAllChildTags] = useState<ChildServiceTag[]>([]);
  const [loading, setLoading] = useState(false);
  const [localChildTagId, setLocalChildTagId] = useState<string | undefined>(
    propChildTagId
  );

  // 👇 Track if base change was manual
  const isManualBaseChange = useRef(false);

  /** Sync from parent */
  useEffect(() => {
    if (propBaseTagId !== selectedBaseTagId) {
      setSelectedBaseTagId(propBaseTagId || "");
    }
    setLocalChildTagId(propChildTagId);
  }, [propBaseTagId, propChildTagId]);

  useEffect(() => {
    loadBaseTags();
    loadAllChildTags();
  }, []);

  /** Load child tags when base changes */
  useEffect(() => {
    if (!selectedBaseTagId) {
      setAvailableChildTags([]);
      return;
    }

    loadChildTags(selectedBaseTagId);
    
    // If base tag has no child tags, automatically assign to base tag
    const selectedBaseTag = baseTags.find(t => t.id === selectedBaseTagId);
    if (selectedBaseTag && selectedBaseTag.childTags.length === 0) {
      onChange(selectedBaseTagId, undefined);
    }
  }, [selectedBaseTagId, baseTags]);

  /** Auto-select base tag when editing */
  useEffect(() => {
    if (localChildTagId && allChildTags.length && !selectedBaseTagId) {
      const tag = allChildTags.find((t) => t.id === localChildTagId);
      if (tag) {
        setSelectedBaseTagId(tag.baseServiceTagId);
      }
    }
  }, [localChildTagId, allChildTags, selectedBaseTagId]);

  /** Restore child selection AFTER child tags load */
  useEffect(() => {
    if (!localChildTagId || availableChildTags.length === 0) return;

    const exists = availableChildTags.some((t) => t.id === localChildTagId);

    if (!exists) {
      setLocalChildTagId(undefined);
      onChange(undefined);
    }
  }, [availableChildTags]);

  const loadBaseTags = async () => {
    const tags = await serviceApi.getAllBaseTags();
    setBaseTags(tags);
  };

  const loadAllChildTags = async () => {
    const tags = await serviceApi.getAllChildTags();
    setAllChildTags(tags);
  };

  const loadChildTags = async (baseTagId: string) => {
    setLoading(true);
    try {
      const tags = await serviceApi.getChildTagsByBaseTag(baseTagId);
      setAvailableChildTags(tags);
    } finally {
      setLoading(false);
    }
  };

  const handleBaseTagChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newBaseTagId = e.target.value || undefined;

    isManualBaseChange.current = true;

    if (newBaseTagId !== selectedBaseTagId) {
      setSelectedBaseTagId(newBaseTagId || "");
      setLocalChildTagId(undefined);
      // If base tag has no child tags, assign directly to base tag
      const selectedBaseTag = baseTags.find(t => t.id === newBaseTagId);
      if (selectedBaseTag && selectedBaseTag.childTags.length === 0) {
        onChange(newBaseTagId, undefined);
      } else {
        onChange(undefined, undefined);
      }
    }
  };

  const handleChildTagChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value || undefined;
    setLocalChildTagId(value);
    onChange(undefined, value); // Pass undefined for baseTagId when child tag is selected
  };

  return (
    <div className="form-section">
      <h2>Service Tags</h2>

      <div className="form-group">
        <label>Base Service Tag</label>
        <select value={selectedBaseTagId} onChange={handleBaseTagChange}>
          <option value="">-- Select Base Service Tag --</option>
          {baseTags.map((tag) => (
            <option key={tag.id} value={tag.id}>
              {tag.name}
            </option>
          ))}
        </select>
      </div>

      {selectedBaseTagId && availableChildTags.length > 0 && (
        <div className="form-group">
          <label>Child Service Tag</label>
          <select
            value={localChildTagId ?? ""}
            onChange={handleChildTagChange}
            disabled={loading}
          >
            <option value="">-- Select Child Service Tag --</option>
            {availableChildTags.map((tag) => (
              <option key={tag.id} value={tag.id}>
                {tag.name}
              </option>
            ))}
          </select>
        </div>
      )}
      {selectedBaseTagId && availableChildTags.length === 0 && (
        <div className="form-group">
          <p style={{ color: '#666', fontStyle: 'italic' }}>
            This base tag has no child tags. The service will be assigned directly to the base tag.
          </p>
        </div>
      )}
    </div>
  );
};

export default ServiceTagSelector;
