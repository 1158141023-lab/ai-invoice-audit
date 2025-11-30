-- 风险企业管理模块初始化数据
-- 版本：v4
-- 日期：2025-11-27

USE ai_invoice_audit;

-- ============================================
-- 1. 插入预置风险标签（14个系统标签）
-- ============================================

INSERT INTO risk_tag_dictionary (tag_id, tag_code, tag_name, tag_category, risk_level, risk_score, tag_color, auto_action, description, usage_guide, is_system_tag, is_enabled, sort_order) VALUES
-- 名单类型标签
('TAG001', 'BLACKLIST', '黑名单', '名单类型', '高风险', 90, '#FF4D4F', '自动拒绝', '已确认存在严重风险的企业，禁止合作', '适用于已被税务稽查确认、司法判决的严重违规企业', TRUE, TRUE, 1),
('TAG002', 'GREYLIST', '灰名单', '名单类型', '中风险', 60, '#FAAD14', '待定', '存在一定风险或争议的企业，需人工复核', '适用于风险证据不充分或需进一步核实的企业', TRUE, TRUE, 2),
('TAG003', 'WHITELIST', '白名单', '名单类型', '低风险', 10, '#52C41A', '无动作', '长期合作、信誉良好的企业，可简化审核', '适用于长期合作且无异常记录的优质供应商', TRUE, TRUE, 3),
('TAG004', 'WATCHLIST', '观察名单', '名单类型', '中风险', 50, '#1890FF', '标记提醒', '需密切关注的企业，不直接拒绝但需记录', '适用于近期出现异常指标但尚未确认风险的企业', TRUE, TRUE, 4),

-- 业务风险标签
('TAG005', 'FAKE_INVOICE', '虚开发票', '业务风险', '高风险', 95, '#FF4D4F', '自动拒绝', '已确认存在虚开增值税发票行为的企业', '适用于被税务稽查、司法判决确认的虚开企业', TRUE, TRUE, 5),
('TAG006', 'CANCELLED_COMPANY', '注销企业', '业务风险', '高风险', 85, '#FF4D4F', '自动拒绝', '企业已注销或吊销营业执照', '适用于工商状态为注销、吊销的企业', TRUE, TRUE, 6),
('TAG007', 'RELATED_PARTY', '关联交易', '业务风险', '中风险', 55, '#FAAD14', '标记提醒', '与主播或工作室存在关联关系的企业', '适用于关联方交易需特别关注的情况', TRUE, TRUE, 7),

-- 合规风险标签
('TAG008', 'ABNORMAL_TAX', '税务异常', '合规风险', '高风险', 80, '#FF7A45', '待定', '被税务机关列入异常户或存在税务违法记录', '适用于税务非正常户、欠税公告等情况', TRUE, TRUE, 8),
('TAG009', 'ABNORMAL_BUSINESS', '工商异常', '合规风险', '中风险', 65, '#FAAD14', '待定', '被工商部门列入经营异常名录', '适用于未按时年报、地址异常等情况', TRUE, TRUE, 9),

-- 行业特征标签
('TAG010', 'LUXURY_GOODS', '奢侈品商家', '行业特征', '中风险', 55, '#722ED1', '待定', '经营奢侈品、高档消费品的企业', '适用于珠宝、名表、高档服饰等奢侈品行业', TRUE, TRUE, 10),
('TAG011', 'JEWELRY_MERCHANT', '珠宝首饰商家', '行业特征', '中风险', 60, '#722ED1', '待定', '经营珠宝首饰的企业', '适用于黄金、钻石、珠宝首饰行业', TRUE, TRUE, 11),
('TAG012', 'PREPAID_CARD_ISSUER', '预付卡发行', '行业特征', '中风险', 60, '#722ED1', '待定', '发行预付卡的企业', '适用于购物卡、储值卡等预付卡业务', TRUE, TRUE, 12),

-- 频次异常标签
('TAG013', 'HIGH_REJECTION_RATE', '高频被拒', '频次异常', '中风险', 70, '#FF7A45', '标记提醒', '近期发票被拒绝频率异常的企业', '适用于拒绝率超过设定阈值的企业', TRUE, TRUE, 13),

-- 信用评级标签
('TAG014', 'DISHONEST_EXECUTOR', '失信被执行人', '信用评级', '高风险', 85, '#FF4D4F', '待定', '企业或法定代表人被列为失信被执行人', '适用于法院执行案件中的失信主体', TRUE, TRUE, 14);

-- ============================================
-- 2. 插入示例风险企业数据
-- ============================================

-- 黑名单企业示例
INSERT INTO risk_enterprise_list (
    enterprise_id, enterprise_name, unified_credit_code, taxpayer_id,
    list_type, list_type_code, risk_tags, primary_risk_tag, risk_level, risk_score,
    legal_representative, registered_capital, establishment_date, business_status,
    industry_category, registered_address, contact_phone,
    risk_description, risk_points, risk_evidence, impact_scope,
    added_by, added_by_role, added_at, status, effective_date, is_enabled, data_source
) VALUES
('ENT20250101001', '北京XX科技有限公司', '91110108MA01234567', '91110108MA01234567',
 '黑名单', 'BLACKLIST', '["BLACKLIST","FAKE_INVOICE","ABNORMAL_TAX"]', '虚开发票', '高风险', 90,
 '张三', 500.00, '2020-05-10', '注销', '信息技术服务业', '北京市海淀区中关村大街XX号', '010-12345678',
 '该企业于2024年12月被北京市税务局第一稽查局确认存在虚开增值税专用发票行为，涉案金额500万元，已被工商部门吊销营业执照',
 '["虚开增值税专用发票500万元","涉及下游企业20家","法定代表人被列为失信被执行人"]',
 '[{"type":"稽查报告","url":"/evidence/report001.pdf","uploadTime":"2024-12-15"}]',
 '全国',
 'admin', 'admin', '2025-01-10 10:00:00', 'active', '2025-01-10 10:00:00', TRUE, '税务稽查公告'),

('ENT20250101002', '上海YY贸易有限公司', '91310115MA09876543', '91310115MA09876543',
 '黑名单', 'BLACKLIST', '["BLACKLIST","CANCELLED_COMPANY"]', '注销企业', '高风险', 85,
 '李四', 100.00, '2019-03-20', '注销', '批发和零售业', '上海市浦东新区XX路XX号', '021-87654321',
 '该企业已于2024年10月注销，注销前存在多起合同纠纷',
 '["企业已注销","注销前存在5起合同纠纷","实际控制人下落不明"]',
 '[]',
 '全国',
 'admin', 'admin', '2025-01-11 14:00:00', 'active', '2025-01-11 14:00:00', TRUE, '人工添加');

-- 灰名单企业示例
INSERT INTO risk_enterprise_list (
    enterprise_id, enterprise_name, unified_credit_code, taxpayer_id,
    list_type, list_type_code, risk_tags, primary_risk_tag, risk_level, risk_score,
    legal_representative, registered_capital, establishment_date, business_status,
    industry_category, registered_address,
    risk_description, risk_points, impact_scope,
    added_by, added_by_role, added_at, status, effective_date, is_enabled, data_source
) VALUES
('ENT20250101003', '深圳ZZ珠宝有限公司', '91440300MA5D123456', '91440300MA5D123456',
 '灰名单', 'GREYLIST', '["GREYLIST","JEWELRY_MERCHANT","HIGH_REJECTION_RATE"]', '珠宝首饰商家', '中风险', 65,
 '王五', 200.00, '2021-06-15', '在业', '珠宝首饰零售', '深圳市罗湖区XX路XX号',
 '该企业为珠宝首饰行业，近三个月发票拒绝率达60%，存在业务真实性疑问',
 '["近三个月拒绝率60%","多次开具大额珠宝发票","业务真实性存疑"]',
 '全国',
 'auditor1', 'auditor', '2025-01-12 09:00:00', 'active', '2025-01-12 09:00:00', TRUE, '系统自动监控'),

('ENT20250101004', '广州AA服饰有限公司', '91440101MA5E234567', '91440101MA5E234567',
 '灰名单', 'GREYLIST', '["GREYLIST","ABNORMAL_BUSINESS","LUXURY_GOODS"]', '工商异常', '中风险', 60,
 '赵六', 300.00, '2020-09-01', '异常', '服装零售', '广州市天河区XX路XX号',
 '该企业被列入工商经营异常名录，原因为未按时提交年度报告',
 '["连续两年未提交年报","经营地址无法联系","工商异常名录"]',
 '广东省',
 'auditor1', 'auditor', '2025-01-13 11:00:00', 'active', '2025-01-13 11:00:00', TRUE, '工商数据同步');

-- 白名单企业示例
INSERT INTO risk_enterprise_list (
    enterprise_id, enterprise_name, unified_credit_code, taxpayer_id,
    list_type, list_type_code, risk_tags, primary_risk_tag, risk_level, risk_score,
    legal_representative, registered_capital, establishment_date, business_status,
    industry_category, registered_address,
    risk_description, risk_points, impact_scope,
    added_by, added_by_role, added_at, status, effective_date, is_enabled, data_source
) VALUES
('ENT20250101005', '北京优质办公用品有限公司', '91110108MA01ABCDEF', '91110108MA01ABCDEF',
 '白名单', 'WHITELIST', '["WHITELIST"]', '长期合作', '低风险', 15,
 '陈七', 1000.00, '2015-03-10', '在业', '办公用品批发', '北京市朝阳区XX路XX号',
 '该企业为长期合作供应商，近三年累计交易200余笔，无异常记录，信誉良好',
 '["长期合作供应商","三年无异常记录","累计交易额300万元"]',
 '全国',
 'admin', 'admin', '2025-01-14 10:00:00', 'active', '2025-01-14 10:00:00', TRUE, '人工添加');

-- 观察名单企业示例
INSERT INTO risk_enterprise_list (
    enterprise_id, enterprise_name, unified_credit_code, taxpayer_id,
    list_type, list_type_code, risk_tags, primary_risk_tag, risk_level, risk_score,
    legal_representative, registered_capital, establishment_date, business_status,
    industry_category, registered_address,
    risk_description, risk_points, impact_scope, hit_count,
    added_by, added_by_role, added_at, status, effective_date, expire_date, is_enabled, data_source
) VALUES
('ENT20250101006', '成都BB信息技术有限公司', '91510100MA62345678', '91510100MA62345678',
 '观察名单', 'WATCHLIST', '["WATCHLIST"]', '需密切关注', '中风险', 50,
 '周八', 500.00, '2022-01-20', '在业', '软件开发', '成都市高新区XX路XX号',
 '该企业近一个月发票提交频率异常增高，从月均2笔增至15笔，需持续观察',
 '["发票提交频率异常增高","业务量突增","需持续观察"]',
 '四川省', 8,
 'auditor1', 'auditor', '2025-01-15 14:00:00', 'active', '2025-01-15 14:00:00', '2025-04-15 23:59:59', TRUE, '系统自动监控');

-- ============================================
-- 3. 插入操作日志示例
-- ============================================

INSERT INTO risk_enterprise_log (
    log_id, enterprise_id, enterprise_name, operation_type, operation_detail,
    operator, operator_role, operation_time, operation_reason
) VALUES
('LOG20250101001', 'ENT20250101001', '北京XX科技有限公司', '新增',
 '{"action":"create","listType":"黑名单","riskTags":["BLACKLIST","FAKE_INVOICE","ABNORMAL_TAX"]}',
 'admin', 'admin', '2025-01-10 10:00:00', '根据税务稽查公告，该企业存在虚开发票行为'),

('LOG20250101002', 'ENT20250101003', '深圳ZZ珠宝有限公司', '新增',
 '{"action":"create","listType":"灰名单","riskTags":["GREYLIST","JEWELRY_MERCHANT","HIGH_REJECTION_RATE"]}',
 'auditor1', 'auditor', '2025-01-12 09:00:00', '系统监控发现该企业拒绝率异常，列入灰名单观察');
