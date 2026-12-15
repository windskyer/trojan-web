-- 礼品卡模块清理 SQL（仅生成，未执行）
-- 兼容 MySQL / SQLite；请在确认目标数据库并备份后手动执行。
-- 请先部署已移除礼品卡模块的版本，避免旧版本再次自动创建这些表。
-- 仅删除礼品卡专用表，不涉及 users、emails、orders、plans 等现有业务表。
-- MySQL 的 DROP TABLE 会隐式提交，不能依赖事务回滚恢复。

DROP TABLE IF EXISTS gift_orders;
DROP TABLE IF EXISTS gift_cards;
DROP TABLE IF EXISTS gift_sessions;
DROP TABLE IF EXISTS gift_challenges;
DROP TABLE IF EXISTS gift_payment_images;
DROP TABLE IF EXISTS gift_products;
DROP TABLE IF EXISTS gift_pricing;

-- 旧版本 LevelDB 中的 gift_card_encryption_key 不属于 SQL 表。
-- 本脚本不处理该键，也不会自动连接或修改任何数据库。
