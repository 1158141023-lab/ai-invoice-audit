import { useState, useEffect, useRef } from 'react';
import { 
  Search, Upload, FileText, Download, Trash2, 
  FolderOpen, File, FileCode, FileSpreadsheet, 
  Image as ImageIcon, MoreVertical, Filter, Plus, Eye, X
} from 'lucide-react';
import { format } from 'date-fns';
import { renderAsync } from 'docx-preview';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/Dialog";

interface Material {
  id: number;
  name: string;
  type: 'template' | 'archive';
  category: string;
  studio_name?: string;
  studio_tax_id?: string;
  archive_date?: string;
  valid_date_start?: string;
  valid_date_end?: string;
  file_path: string;
  file_size: number;
  file_format: string;
  download_count: number;
  uploaded_by: string;
  created_at: string;
}

const CATEGORIES = [
  '场地与资产管理',
  '人员与用工管理',
  '业务运营管理',
  '财税风控管理'
];

export default function MaterialLibraryPage() {
  const [activeTab, setActiveTab] = useState<'template' | 'archive'>('archive');
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [groupBy, setGroupBy] = useState<'none' | 'tax_id' | 'file_type' | 'file_name'>('none');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  
  // 预览状态
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMaterial, setPreviewMaterial] = useState<Material | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  
  // 编辑表单状态
  const [editStudioName, setEditStudioName] = useState('');
  const [editStudioTaxId, setEditStudioTaxId] = useState('');
  const [editArchiveDate, setEditArchiveDate] = useState('');
  const [editValidDateStart, setEditValidDateStart] = useState('');
  const [editValidDateEnd, setEditValidDateEnd] = useState('');
  
  // 上传表单状态
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadCategory, setUploadCategory] = useState(CATEGORIES[0]);
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState('');
  const [uploadStudioName, setUploadStudioName] = useState('');
  const [uploadStudioTaxId, setUploadStudioTaxId] = useState('');
  const [uploadArchiveDate, setUploadArchiveDate] = useState('');
  const [uploadValidDateStart, setUploadValidDateStart] = useState('');
  const [uploadValidDateEnd, setUploadValidDateEnd] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      console.log('Fetching materials with params:', {
        type: activeTab,
        category: selectedCategory === 'all' ? undefined : selectedCategory,
        search
      });
      const res = await api.materials.list({
        type: activeTab,
        category: selectedCategory === 'all' ? undefined : selectedCategory,
        search
      });
      console.log('Materials fetched:', res.data);
      setMaterials(res.data);
    } catch (error) {
      console.error('获取材料列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, [activeTab, selectedCategory, search]);

  // 将日期转换为 YYYY-MM-DD 格式
  const formatDateForInput = (dateString: string | undefined) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch {
      return '';
    }
  };

  // 处理文件预览
  const handlePreview = async (material: Material) => {
    setPreviewMaterial(material);
    setPreviewOpen(true);
    setPreviewLoading(true);
    setIsEditMode(false);
    
    // 初始化编辑表单的值
    if (material.type === 'archive') {
      setEditStudioName(material.studio_name || '');
      setEditStudioTaxId(material.studio_tax_id || '');
      setEditArchiveDate(formatDateForInput(material.archive_date));
      setEditValidDateStart(formatDateForInput(material.valid_date_start));
      setEditValidDateEnd(formatDateForInput(material.valid_date_end));
    }

    const ext = material.file_format.toLowerCase();
    
    // 如果是 DOCX，需要异步渲染
    if (ext === 'docx') {
      try {
        const url = `${api.materials.downloadUrl(material.id)}&inline=true`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Download failed');
        const blob = await response.blob();
        
        // 稍作延迟确保 DOM 已挂载
        setTimeout(async () => {
          if (previewContainerRef.current) {
            previewContainerRef.current.innerHTML = ''; // 清空之前的
            await renderAsync(blob, previewContainerRef.current, previewContainerRef.current, {
              className: 'docx-viewer',
              inWrapper: true,
              ignoreWidth: false,
              ignoreHeight: false
            });
          }
          setPreviewLoading(false);
        }, 100);
      } catch (error) {
        console.error('Preview failed:', error);
        setPreviewLoading(false);
      }
    } else {
      setPreviewLoading(false);
    }
  };

  const handleUpload = async () => {
    if (!uploadFile) return;

    // 确定最终使用的分类
    const finalCategory = isCustomCategory ? customCategory.trim() : uploadCategory;
    
    if (!finalCategory) {
      alert('请输入分类名称');
      return;
    }

    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('type', activeTab);
    formData.append('category', finalCategory);
    if (activeTab === 'archive') {
      formData.append('studioName', uploadStudioName);
      if (uploadStudioTaxId) formData.append('studioTaxId', uploadStudioTaxId);
      if (uploadArchiveDate) formData.append('archiveDate', uploadArchiveDate);
      if (uploadValidDateStart) formData.append('validDateStart', uploadValidDateStart);
      if (uploadValidDateEnd) formData.append('validDateEnd', uploadValidDateEnd);
    }

    try {
      await api.materials.upload(formData);
      setIsUploadOpen(false);
      setUploadFile(null);
      setIsCustomCategory(false);
      setCustomCategory('');
      setUploadCategory(CATEGORIES[0]);
      setUploadStudioName('');
      setUploadStudioTaxId('');
      setUploadArchiveDate('');
      setUploadValidDateStart('');
      setUploadValidDateEnd('');
      fetchMaterials();
      alert('上传成功');
    } catch (error) {
      console.error('上传失败:', error);
      alert('上传失败，请重试');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个文件吗？')) return;
    try {
      await api.materials.delete(id.toString());
      fetchMaterials();
    } catch (error) {
      console.error('删除失败:', error);
      alert('删除失败');
    }
  };

  const handleSaveEdit = async () => {
    if (!previewMaterial) return;
    
    try {
      await api.materials.update(previewMaterial.id.toString(), {
        studio_name: editStudioName,
        studio_tax_id: editStudioTaxId,
        archive_date: editArchiveDate,
        valid_date_start: editValidDateStart,
        valid_date_end: editValidDateEnd
      });
      
      // 更新本地状态
      setPreviewMaterial({
        ...previewMaterial,
        studio_name: editStudioName,
        studio_tax_id: editStudioTaxId,
        archive_date: editArchiveDate,
        valid_date_start: editValidDateStart,
        valid_date_end: editValidDateEnd
      });
      
      setIsEditMode(false);
      fetchMaterials();
      alert('保存成功');
    } catch (error) {
      console.error('保存失败:', error);
      alert('保存失败，请重试');
    }
  };

  const handleCancelEdit = () => {
    // 恢复原始值
    if (previewMaterial) {
      setEditStudioName(previewMaterial.studio_name || '');
      setEditStudioTaxId(previewMaterial.studio_tax_id || '');
      setEditArchiveDate(formatDateForInput(previewMaterial.archive_date));
      setEditValidDateStart(formatDateForInput(previewMaterial.valid_date_start));
      setEditValidDateEnd(formatDateForInput(previewMaterial.valid_date_end));
    }
    setIsEditMode(false);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (format: string) => {
    const ext = format.toLowerCase();
    if (['doc', 'docx'].includes(ext)) return <FileText className="text-blue-500" />;
    if (['xls', 'xlsx'].includes(ext)) return <FileSpreadsheet className="text-green-500" />;
    if (['pdf'].includes(ext)) return <FileCode className="text-red-500" />; // Lucide doesn't have PDF icon, using FileCode as placeholder or use generic File
    if (['jpg', 'jpeg', 'png'].includes(ext)) return <ImageIcon className="text-purple-500" />;
    return <File className="text-gray-500" />;
  };

  // 按照选择的方式分组文件
  const groupMaterials = () => {
    if (groupBy === 'none') {
      return { '全部文件': materials };
    }

    const grouped: { [key: string]: Material[] } = {};

    if (groupBy === 'tax_id') {
      materials.forEach(material => {
        const key = material.studio_tax_id || '未分类';
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(material);
      });
    } else if (groupBy === 'file_type') {
      materials.forEach(material => {
        const ext = material.file_format.toUpperCase();
        if (!grouped[ext]) grouped[ext] = [];
        grouped[ext].push(material);
      });
    } else if (groupBy === 'file_name') {
      materials.forEach(material => {
        // 按文件名首字母分组
        const firstChar = material.name.charAt(0).toUpperCase();
        const key = /[A-Z]/.test(firstChar) ? firstChar : /[0-9]/.test(firstChar) ? '0-9' : '其他';
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(material);
      });
    }

    return grouped;
  };

  const groupedMaterials = groupMaterials();

  // 渲染预览内容
  const renderPreviewContent = () => {
    if (!previewMaterial) return null;
    const ext = previewMaterial.file_format.toLowerCase();
    const url = `${api.materials.downloadUrl(previewMaterial.id)}&inline=true`;

    if (previewLoading) {
      return (
        <div className="flex items-center justify-center h-[600px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      );
    }

    if (ext === 'docx') {
      return (
        <div 
          ref={previewContainerRef} 
          className="w-full h-[70vh] overflow-y-auto bg-gray-100 p-4 rounded-md"
          style={{ minHeight: '600px' }}
        >
          {/* DOCX will be rendered here */}
        </div>
      );
    }

    if (ext === 'pdf') {
      return (
        <iframe 
          src={url} 
          className="w-full h-[70vh] rounded-md border border-gray-200"
          title="PDF Preview"
        />
      );
    }

    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) {
      return (
        <div className="flex items-center justify-center h-[70vh] bg-gray-50 rounded-md overflow-auto">
          <img 
            src={url} 
            alt={previewMaterial.name} 
            className="max-w-full max-h-full object-contain shadow-lg"
          />
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center h-[600px] text-gray-500">
        <File size={64} className="mb-4 text-gray-300" />
        <p className="text-lg font-medium">该文件格式暂不支持在线预览</p>
        <p className="mt-2 text-sm">请在列表页下载查看</p>
      </div>
    );
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">材料归档库</h1>
          <p className="text-gray-500 mt-1">管理所有主播工作室的合同模板与归档文件</p>
        </div>
        <Button onClick={() => setIsUploadOpen(true)} className="flex items-center gap-2">
          <Upload size={16} />
          上传{activeTab === 'template' ? '模板' : '归档'}
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        {/* Tab切换 */}
        <div className="flex border-b border-gray-200">
          <button
            className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${
              activeTab === 'archive'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('archive')}
          >
            已归档文件
          </button>
          <button
            className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${
              activeTab === 'template'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('template')}
          >
            空白模板库
          </button>
        </div>

        {/* 筛选栏 */}
        <div className="bg-white p-4 rounded-lg border border-gray-200 flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-400" />
            <span className="text-sm font-medium text-gray-700">筛选：</span>
          </div>
          
          <select
            className="h-9 px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="all">所有分类</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          {/* 排列方式选择器 - 仅在已归档文件标签页显示 */}
          {activeTab === 'archive' && (
            <>
              <div className="h-6 w-px bg-gray-300"></div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">排列方式：</span>
                <select
                  className="h-9 px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  value={groupBy}
                  onChange={(e) => setGroupBy(e.target.value as 'none' | 'tax_id' | 'file_type' | 'file_name')}
                >
                  <option value="none">默认排列</option>
                  <option value="tax_id">按企业税号归集</option>
                  <option value="file_type">按文件类型归集</option>
                  <option value="file_name">按文件名归集</option>
                </select>
              </div>
            </>
          )}

          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <Input
              placeholder={activeTab === 'archive' ? "搜索文件名、工作室名称或税号..." : "搜索模板名称..."}
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* 文件列表 */}
      {loading ? (
        <div className="text-center py-20 text-gray-500">加载中...</div>
      ) : materials.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-lg border border-dashed border-gray-300">
          <FolderOpen className="mx-auto h-12 w-12 text-gray-300" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">暂无文件</h3>
          <p className="mt-1 text-sm text-gray-500">
            {search || selectedCategory !== 'all' ? '换个搜索词试试？' : '点击右上角上传按钮添加文件'}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedMaterials).map(([groupName, groupFiles]) => (
            <div key={groupName}>
              {/* 分组标题 - 仅在非默认排列时显示 */}
              {groupBy !== 'none' && (
                <div className="mb-4 flex items-center gap-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {groupBy === 'tax_id' && groupName !== '未分类' ? (
                      <span>
                        <span className="text-gray-500 text-sm font-normal">税号: </span>
                        {groupName}
                      </span>
                    ) : groupBy === 'file_type' ? (
                      <span>
                        <span className="text-gray-500 text-sm font-normal">文件类型: </span>
                        {groupName}
                      </span>
                    ) : groupBy === 'file_name' ? (
                      <span>
                        <span className="text-gray-500 text-sm font-normal">文件名: </span>
                        {groupName}
                      </span>
                    ) : (
                      groupName
                    )}
                  </h3>
                  <div className="flex-1 h-px bg-gray-200"></div>
                  <span className="text-sm text-gray-500">{groupFiles.length} 个文件</span>
                </div>
              )}
              
              {/* 文件网格 */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {groupFiles.map((file) => (
            <Card key={file.id} className="hover:shadow-md transition-shadow group relative">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    {getFileIcon(file.file_format)}
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handlePreview(file)}
                      className="p-1.5 text-gray-500 hover:text-primary hover:bg-blue-50 rounded"
                      title="在线查看"
                    >
                      <Eye size={16} />
                    </button>
                    <a 
                      href={api.materials.downloadUrl(file.id)}
                      className="p-1.5 text-gray-500 hover:text-primary hover:bg-blue-50 rounded"
                      title="下载"
                    >
                      <Download size={16} />
                    </a>
                    <button 
                      onClick={() => handleDelete(file.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"
                      title="删除"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                
                <div className="mt-4">
                  {/* 归档文件：工作室信息置顶显示 */}
                  {file.type === 'archive' && file.studio_name && (
                    <div className="mb-3 p-2.5 bg-blue-50 border border-blue-100 rounded-lg">
                      <div className="flex items-center gap-1.5 mb-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                        <span className="text-sm font-semibold text-blue-900 truncate">
                          {file.studio_name}
                        </span>
                      </div>
                      {file.studio_tax_id && (
                        <div className="text-xs text-blue-700 pl-3 font-mono">
                          税号: {file.studio_tax_id}
                        </div>
                      )}
                    </div>
                  )}

                  <h3 className="font-medium text-gray-900 truncate" title={file.name}>
                    {file.name}
                  </h3>
                  <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                    <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600 truncate max-w-[120px]">
                      {file.category}
                    </span>
                    <span>{formatFileSize(file.file_size)}</span>
                  </div>
                  
                  {/* 归档文件：其他信息 */}
                  {file.type === 'archive' && (
                    <div className="mt-2 space-y-1">
                      {file.archive_date && (
                        <div className="text-xs text-gray-500 flex items-center gap-1">
                          <span className="text-gray-400">归档:</span>
                          <span>{format(new Date(file.archive_date), 'yyyy-MM-dd')}</span>
                        </div>
                      )}
                      {(file.valid_date_start || file.valid_date_end) && (
                        <div className="text-xs text-gray-500 flex items-center gap-1">
                          <span className="text-gray-400">有效期:</span>
                          <span>
                            {file.valid_date_start ? format(new Date(file.valid_date_start), 'yyyy-MM-dd') : '—'}
                            {' 至 '}
                            {file.valid_date_end ? format(new Date(file.valid_date_end), 'yyyy-MM-dd') : '—'}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                    <span>上传 {format(new Date(file.created_at), 'yyyy-MM-dd')}</span>
                    <span>下载 {file.download_count} 次</span>
                  </div>
                </div>
              </CardContent>
            </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 上传弹窗 */}
      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader className="px-6 pt-6">
            <DialogTitle>上传{activeTab === 'template' ? '空白模板' : '归档材料'}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 px-6 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">文件分类</label>
              {!isCustomCategory ? (
                <div className="flex gap-2">
                  <select
                    className="flex-1 h-9 px-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value)}
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {activeTab === 'template' && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setIsCustomCategory(true)}
                      className="whitespace-nowrap"
                    >
                      新增分类
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Input
                      placeholder="请输入新的分类名称"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="flex-1"
                      autoFocus
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setIsCustomCategory(false);
                        setCustomCategory('');
                      }}
                      className="whitespace-nowrap"
                    >
                      取消
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500">输入新的分类名称后直接上传即可</p>
                </div>
              )}
            </div>

            {activeTab === 'archive' && (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">工作室名称 <span className="text-red-500">*</span></label>
                  <Input
                    placeholder="请输入归属的工作室名称"
                    value={uploadStudioName}
                    onChange={(e) => setUploadStudioName(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">工作室税号</label>
                  <Input
                    placeholder="请输入工作室税号（选填）"
                    value={uploadStudioTaxId}
                    onChange={(e) => setUploadStudioTaxId(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">归档日期</label>
                  <Input
                    type="date"
                    value={uploadArchiveDate}
                    onChange={(e) => setUploadArchiveDate(e.target.value)}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">有效期开始</label>
                    <Input
                      type="date"
                      value={uploadValidDateStart}
                      onChange={(e) => setUploadValidDateStart(e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">有效期结束</label>
                    <Input
                      type="date"
                      value={uploadValidDateEnd}
                      onChange={(e) => setUploadValidDateEnd(e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">选择文件</label>
              <div 
                className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary hover:bg-blue-50 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                />
                {uploadFile ? (
                  <div className="flex items-center justify-center gap-2 text-primary">
                    <FileText size={20} />
                    <span className="font-medium">{uploadFile.name}</span>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex justify-center text-gray-400">
                      <Upload size={32} />
                    </div>
                    <div className="text-sm text-gray-500">
                      点击或拖拽文件到此处
                    </div>
                    <div className="text-xs text-gray-400">
                      支持 Word, Excel, PDF, 图片等格式
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="px-6 pb-6">
            <Button variant="outline" onClick={() => setIsUploadOpen(false)}>取消</Button>
            <Button onClick={handleUpload} disabled={!uploadFile}>确认上传</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 预览弹窗 - 宽幅模式 */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-[1400px] w-[95vw] h-[90vh] flex flex-col p-0">
          <DialogHeader className="p-4 border-b flex-shrink-0">
            <DialogTitle className="flex items-center justify-between">
              <span className="truncate pr-8">{previewMaterial?.name}</span>
              {previewMaterial?.type === 'archive' && !isEditMode && (
                <Button size="sm" onClick={() => setIsEditMode(true)}>编辑信息</Button>
              )}
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-hidden flex">
            {/* 左侧：文件预览 */}
            <div className={`${previewMaterial?.type === 'archive' ? 'w-2/3' : 'w-full'} overflow-auto bg-gray-100 p-4 border-r`}>
              {renderPreviewContent()}
            </div>

            {/* 右侧：归档文件信息（仅归档文件显示） */}
            {previewMaterial?.type === 'archive' && (
              <div className="w-1/3 overflow-auto bg-white p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">归档信息</h3>
                
                <div className="space-y-4">
                  {/* 工作室名称 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      工作室名称 {isEditMode && <span className="text-red-500">*</span>}
                    </label>
                    {isEditMode ? (
                      <Input
                        value={editStudioName}
                        onChange={(e) => setEditStudioName(e.target.value)}
                        placeholder="请输入工作室名称"
                      />
                    ) : (
                      <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                        {previewMaterial.studio_name || '—'}
                      </p>
                    )}
                  </div>

                  {/* 工作室税号 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      工作室税号
                    </label>
                    {isEditMode ? (
                      <Input
                        value={editStudioTaxId}
                        onChange={(e) => setEditStudioTaxId(e.target.value)}
                        placeholder="请输入工作室税号"
                      />
                    ) : (
                      <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                        {previewMaterial.studio_tax_id || '—'}
                      </p>
                    )}
                  </div>

                  {/* 归档日期 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      归档日期
                    </label>
                    {isEditMode ? (
                      <Input
                        type="date"
                        value={editArchiveDate}
                        onChange={(e) => setEditArchiveDate(e.target.value)}
                      />
                    ) : (
                      <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                        {previewMaterial.archive_date ? format(new Date(previewMaterial.archive_date), 'yyyy-MM-dd') : '—'}
                      </p>
                    )}
                  </div>

                  {/* 有效期开始 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      有效期开始
                    </label>
                    {isEditMode ? (
                      <Input
                        type="date"
                        value={editValidDateStart}
                        onChange={(e) => setEditValidDateStart(e.target.value)}
                      />
                    ) : (
                      <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                        {previewMaterial.valid_date_start ? format(new Date(previewMaterial.valid_date_start), 'yyyy-MM-dd') : '—'}
                      </p>
                    )}
                  </div>

                  {/* 有效期结束 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      有效期结束
                    </label>
                    {isEditMode ? (
                      <Input
                        type="date"
                        value={editValidDateEnd}
                        onChange={(e) => setEditValidDateEnd(e.target.value)}
                      />
                    ) : (
                      <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                        {previewMaterial.valid_date_end ? format(new Date(previewMaterial.valid_date_end), 'yyyy-MM-dd') : '—'}
                      </p>
                    )}
                  </div>

                  {/* 其他信息 */}
                  <div className="pt-4 border-t">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">文件分类:</span>
                        <span className="text-gray-900 font-medium">{previewMaterial.category}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">文件大小:</span>
                        <span className="text-gray-900">{formatFileSize(previewMaterial.file_size)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">上传时间:</span>
                        <span className="text-gray-900">{format(new Date(previewMaterial.created_at), 'yyyy-MM-dd HH:mm')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">下载次数:</span>
                        <span className="text-gray-900">{previewMaterial.download_count} 次</span>
                      </div>
                    </div>
                  </div>

                  {/* 编辑模式下的操作按钮 */}
                  {isEditMode && (
                    <div className="pt-4 flex gap-2">
                      <Button onClick={handleSaveEdit} className="flex-1">保存</Button>
                      <Button variant="outline" onClick={handleCancelEdit} className="flex-1">取消</Button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="p-4 border-t flex-shrink-0 bg-white">
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
