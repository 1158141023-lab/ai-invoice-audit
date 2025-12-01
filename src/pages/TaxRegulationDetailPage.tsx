import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { ArrowLeft, Edit, Download, FileText, Calendar, Building2, Hash } from 'lucide-react'

// 法规类型
type RegulationType = '税法' | '财会准则' | '发票管理' | '行业政策' | '其他'

// 法规状态
type RegulationStatus = '现行有效' | '已废止' | '即将实施'

interface TaxRegulation {
  id: string
  title: string
  type: RegulationType
  code: string
  issuingAuthority: string
  issueDate: string
  effectiveDate: string
  status: RegulationStatus
  summary: string
  content: string
  attachmentUrl?: string
  tags: string[]
  createdBy: string
  createdAt: string
}

const TaxRegulationDetailPage = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [regulation, setRegulation] = useState<TaxRegulation | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // TODO: 从API加载数据
    // 模拟数据加载
    setTimeout(() => {
      setRegulation({
        id: '1',
        title: '中华人民共和国增值税暂行条例',
        type: '税法',
        code: '国令第691号',
        issuingAuthority: '国务院',
        issueDate: '2017-11-19',
        effectiveDate: '2017-11-19',
        status: '现行有效',
        summary: '为了规范增值税的征收和缴纳，保障国家税收收入，促进国民经济健康发展，制定本条例。本条例适用于在中华人民共和国境内销售货物或者加工、修理修配劳务，销售服务、无形资产、不动产以及进口货物的单位和个人。',
        content: `第一条 在中华人民共和国境内销售货物或者加工、修理修配劳务，销售服务、无形资产、不动产以及进口货物的单位和个人，为增值税的纳税人，应当依照本条例缴纳增值税。

第二条 增值税税率：
（一）纳税人销售货物、劳务、有形动产租赁服务或者进口货物，除本条第二项、第四项、第五项另有规定外，税率为13%。
（二）纳税人销售交通运输、邮政、基础电信、建筑、不动产租赁服务，销售不动产，转让土地使用权，销售或者进口下列货物，税率为9%：
1.粮食等农产品、食用植物油、食用盐；
2.自来水、暖气、冷气、热水、煤气、石油液化气、天然气、二甲醚、沼气、居民用煤炭制品；
3.图书、报纸、杂志、音像制品、电子出版物；
4.饲料、化肥、农药、农机、农膜；
5.国务院规定的其他货物。
（三）纳税人销售服务、无形资产，除本条第一项、第二项、第五项另有规定外，税率为6%。
（四）纳税人出口货物，税率为零；但是，国务院另有规定的除外。
（五）境内单位和个人跨境销售国务院规定范围内的服务、无形资产，税率为零。

第三条 纳税人兼营不同税率的项目，应当分别核算不同税率项目的销售额；未分别核算销售额的，从高适用税率。

第四条 除本条例第十一条规定外，纳税人销售货物、劳务、服务、无形资产、不动产（以下统称应税销售行为），应纳税额为当期销项税额抵扣当期进项税额后的余额。应纳税额计算公式：
应纳税额=当期销项税额-当期进项税额

当期销项税额小于当期进项税额不足抵扣时，其不足部分可以结转下期继续抵扣。

第五条 纳税人发生应税销售行为，按照销售额和本条例第二条规定的税率计算收取的增值税额，为销项税额。销项税额计算公式：
销项税额=销售额×税率

第六条 销售额为纳税人发生应税销售行为收取的全部价款和价外费用，但是不包括收取的销项税额。

销售额以人民币计算。纳税人以人民币以外的货币结算销售额的，应当折合成人民币计算。`,
        attachmentUrl: 'https://www.gov.cn/zhengce/content/2017-11/19/content_5241221.htm',
        tags: ['增值税', '税收法规', '国务院令'],
        createdBy: '管理员',
        createdAt: '2025-01-01'
      })
      setLoading(false)
    }, 500)
  }, [id])

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-96">
        <div className="text-gray-500">加载中...</div>
      </div>
    )
  }

  if (!regulation) {
    return (
      <div className="p-6 flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-gray-500 mb-4">未找到该法规</p>
          <Button onClick={() => navigate('/tax-regulations')}>返回列表</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* 头部操作 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/tax-regulations')}
          >
            <ArrowLeft size={18} />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">法规详情</h1>
            <p className="text-sm text-gray-500 mt-1">查看完整的法规内容和相关信息</p>
          </div>
        </div>
        <div className="flex gap-2">
          {regulation.attachmentUrl && (
            <Button
              variant="outline"
              onClick={() => window.open(regulation.attachmentUrl, '_blank')}
            >
              <Download size={18} className="mr-2" />
              下载附件
            </Button>
          )}
          <Button onClick={() => navigate(`/tax-regulations/edit/${regulation.id}`)}>
            <Edit size={18} className="mr-2" />
            编辑
          </Button>
        </div>
      </div>

      {/* 法规标题和状态 */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-3xl font-bold text-gray-900">{regulation.title}</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {regulation.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <Badge
            variant={
              regulation.status === '现行有效'
                ? 'success'
                : regulation.status === '已废止'
                ? 'secondary'
                : 'default'
            }
            className="text-base px-4 py-2"
          >
            {regulation.status}
          </Badge>
        </div>

        {/* 基本信息网格 */}
        <div className="grid grid-cols-2 gap-6 pt-6 border-t">
          <div className="flex items-start gap-3">
            <FileText className="text-gray-400 mt-1" size={20} />
            <div>
              <div className="text-sm text-gray-500">法规类型</div>
              <div className="font-medium text-gray-900 mt-1">{regulation.type}</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Hash className="text-gray-400 mt-1" size={20} />
            <div>
              <div className="text-sm text-gray-500">法规文号</div>
              <div className="font-medium text-gray-900 mt-1 font-mono">{regulation.code}</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Building2 className="text-gray-400 mt-1" size={20} />
            <div>
              <div className="text-sm text-gray-500">发布机关</div>
              <div className="font-medium text-gray-900 mt-1">{regulation.issuingAuthority}</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Calendar className="text-gray-400 mt-1" size={20} />
            <div>
              <div className="text-sm text-gray-500">发布日期</div>
              <div className="font-medium text-gray-900 mt-1">{regulation.issueDate}</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Calendar className="text-gray-400 mt-1" size={20} />
            <div>
              <div className="text-sm text-gray-500">生效日期</div>
              <div className="font-medium text-gray-900 mt-1">{regulation.effectiveDate}</div>
            </div>
          </div>
        </div>
      </Card>

      {/* 法规摘要 */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-3">法规摘要</h3>
        <p className="text-gray-700 leading-relaxed">{regulation.summary}</p>
      </Card>

      {/* 法规全文 */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">法规全文</h3>
        <div className="prose prose-sm max-w-none">
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
            <pre className="whitespace-pre-wrap font-sans text-gray-800 leading-relaxed">
              {regulation.content}
            </pre>
          </div>
        </div>
      </Card>

      {/* 附加信息 */}
      <Card className="p-6 bg-gray-50">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div>
            <span>创建人：</span>
            <span className="font-medium text-gray-900">{regulation.createdBy}</span>
          </div>
          <div>
            <span>创建时间：</span>
            <span className="font-medium text-gray-900">{regulation.createdAt}</span>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default TaxRegulationDetailPage
