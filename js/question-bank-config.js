/**
 * ============================================================
 *  question-bank-config.js — 题库数据配置
 * ============================================================
 */
const QUESTION_BANK = {
  title: '赛题训练题库',
  subtitle: '40 道模拟命题，覆盖团队赛与个人赛两大场景',
  repoBase: './QuestionBank',
  sections: [
    {
      id: 'team',
      title: '团队赛命题',
      description: '跨学科团队协作，环境科学、物联网、数据分析等方向',
      files: [
        { id: 'q-01', title: '校园微气候监测与气候变化分析', path: 'TeamQuestions/01_校园微气候监测与气候变化分析.md' },
        { id: 'q-02', title: '植物生长环境调控实验装置设计与数据分析', path: 'TeamQuestions/02_植物生长环境调控实验装置.md' },
        { id: 'q-03', title: '光照环境对人体生物节律影响的研究装置', path: 'TeamQuestions/03_光照对人体生物节律影响研究装置.md' },
        { id: 'q-04', title: '声学信号处理与智能照明系统设计', path: 'TeamQuestions/04_声学信号处理与智能照明系统.md' },
        { id: 'q-05', title: '运动数据采集与体育科学分析', path: 'TeamQuestions/05_运动数据采集与体育科学分析.md' },
        { id: 'q-06', title: '校园空气质量调查与数据可视化', path: 'TeamQuestions/06_校园空气质量调查与数据可视化.md' },
        { id: 'q-07', title: '垃圾分类行为调查分析与智能提示装置设计', path: 'TeamQuestions/07_垃圾分类行为分析与智能装置设计.md' },
        { id: 'q-08', title: '基于多技术融合的随身安全防护系统设计', path: 'TeamQuestions/08_多技术融合安全防护系统设计.md' },
        { id: 'q-09', title: '自动灌溉系统的工程设计与水文学分析', path: 'TeamQuestions/09_自动灌溉工程设计与水文学分析.md' },
        { id: 'q-10', title: '仿生向日葵追光系统的设计与光学效率分析', path: 'TeamQuestions/10_仿生向日葵系统设计与光学效率分析.md' },
        { id: 'q-11', title: '校园碳足迹核算与减排方案设计', path: 'TeamQuestions/11_校园碳足迹核算与减排方案设计.md' },
        { id: 'q-12', title: '分布式光伏发电系统设计与效率分析', path: 'TeamQuestions/12_分布式光伏发电系统设计与效率分析.md' },
        { id: 'q-13', title: '精准农业环境监测与决策支持系统设计', path: 'TeamQuestions/13_精准农业决策支持系统设计.md' },
        { id: 'q-14', title: '基于图像特征识别的智能分类系统设计与社会调查', path: 'TeamQuestions/14_基于图像识别的智能分类系统设计.md' },
        { id: 'q-15', title: '城市交通流量建模与信号灯优化方案', path: 'TeamQuestions/15_城市交通流量建模与信号优化.md' },
        { id: 'q-16', title: '可穿戴健康监测装置与生理数据分析', path: 'TeamQuestions/16_可穿戴健康监测与数据分析.md' },
        { id: 'q-17', title: '流域水质多参数评价与数据处理', path: 'TeamQuestions/17_流域水质评价与数据处理.md' },
        { id: 'q-18', title: '基于机器学习的空气质量预测模型', path: 'TeamQuestions/18_基于机器学习的空气质量预测.md' },
        { id: 'q-19', title: '建筑火灾疏散仿真与智能指示系统', path: 'TeamQuestions/19_建筑火灾疏散仿真与智能指示.md' },
        { id: 'q-20', title: '生物多样性监测与生态数据分析', path: 'TeamQuestions/20_生物多样性监测与数据科学.md' }
      ]
    },
    {
      id: 'personal',
      title: '个人赛命题',
      description: '编程算法、物理实验、化学分析、生物实验四大模块',
      files: [
        { id: 'p-01', title: '图像退化识别与批量复原', path: 'PersonalQuestions/01_图像退化识别与批量复原.md' },
        { id: 'p-02', title: '数据清洗与异常检测', path: 'PersonalQuestions/02_数据清洗与异常检测.md' },
        { id: 'p-03', title: '最短路径算法实现与验证', path: 'PersonalQuestions/03_最短路径算法实现与验证.md' },
        { id: 'p-04', title: '音频信号滤波与频谱分析', path: 'PersonalQuestions/04_音频信号滤波与频谱分析.md' },
        { id: 'p-05', title: '图像边缘检测与几何测量', path: 'PersonalQuestions/05_图像边缘检测与几何测量.md' },
        { id: 'p-06', title: '排序算法效率对比实验', path: 'PersonalQuestions/06_排序算法效率对比实验.md' },
        { id: 'p-07', title: '简单密码学加解密系统设计', path: 'PersonalQuestions/07_简单密码学加解密系统设计.md' },
        { id: 'p-08', title: '自由落体法测量本地重力加速度', path: 'PersonalQuestions/08_自由落体法测量重力加速度.md' },
        { id: 'p-09', title: '凸透镜焦距测定与成像规律验证', path: 'PersonalQuestions/09_凸透镜焦距测定与成像规律验证.md' },
        { id: 'p-10', title: '伏安法测电阻及系统误差分析', path: 'PersonalQuestions/10_伏安法测电阻及误差分析.md' },
        { id: 'p-11', title: '混合法测定水的比热容', path: 'PersonalQuestions/11_混合法测定水的比热容.md' },
        { id: 'p-12', title: '弦振动频率与张力关系研究', path: 'PersonalQuestions/12_弦振动频率与张力关系研究.md' },
        { id: 'p-13', title: '未知白色粉末的定性鉴别', path: 'PersonalQuestions/13_未知白色粉末的定性鉴别.md' },
        { id: 'p-14', title: '食醋中醋酸含量的滴定测定', path: 'PersonalQuestions/14_食醋中醋酸含量的滴定测定.md' },
        { id: 'p-15', title: '粗盐提纯及产率与纯度检验', path: 'PersonalQuestions/15_粗盐提纯及产率与纯度检验.md' },
        { id: 'p-16', title: '酸碱中和滴定曲线的绘制与终点判断', path: 'PersonalQuestions/16_酸碱中和滴定曲线的绘制.md' },
        { id: 'p-17', title: '洋葱鳞片叶表皮细胞临时装片制作与观察', path: 'PersonalQuestions/17_洋葱鳞片叶表皮细胞临时装片制作与观察.md' },
        { id: 'p-18', title: '探究影响种子萌发的环境条件', path: 'PersonalQuestions/18_探究影响种子萌发的环境条件.md' },
        { id: 'p-19', title: '食物中主要营养成分的检测', path: 'PersonalQuestions/19_食物中主要营养成分的检测实验.md' },
        { id: 'p-20', title: '校园植物多样性调查与标本制作', path: 'PersonalQuestions/20_校园植物多样性调查与标本制作.md' }
      ]
    }
  ]
};
