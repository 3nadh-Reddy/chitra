INSERT INTO dbo.ToleranceSetting (SettingKey, SettingValue, Description)
SELECT v.SettingKey, v.SettingValue, v.Description
FROM (VALUES
    (N'AmountTolerance',    100, N'Ignore amount differences up to this many rupees'),
    (N'WeightTolerancePct', 2,   N'Ignore weight differences up to this percentage')
) AS v (SettingKey, SettingValue, Description)
WHERE NOT EXISTS (SELECT 1 FROM dbo.ToleranceSetting t WHERE t.SettingKey = v.SettingKey);
