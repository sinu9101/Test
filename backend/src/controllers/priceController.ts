import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import * as XLSX from 'xlsx';
import { PriceQuery } from '../types';

const prisma = new PrismaClient();

// 날짜별 또는 품목별 가격 조회
export const getPrices = async (req: Request, res: Response) => {
  try {
    const { date, itemName, grade } = req.query as PriceQuery;

    const where: any = {};

    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      where.date = {
        gte: startDate,
        lte: endDate,
      };
    }

    if (itemName) {
      where.itemName = {
        contains: itemName,
      };
    }

    if (grade) {
      where.grade = grade;
    }

    const prices = await prisma.price.findMany({
      where,
      include: {
        item: true,
      },
      orderBy: [
        { date: 'desc' },
        { itemName: 'asc' },
      ],
      take: 1000, // 최대 1000개 제한
    });

    res.json({
      success: true,
      count: prices.length,
      data: prices,
    });
  } catch (error) {
    console.error('Error fetching prices:', error);
    res.status(500).json({
      success: false,
      error: '가격 정보를 불러오는 중 오류가 발생했습니다.',
    });
  }
};

// 가격 추이 조회
export const getPriceTrend = async (req: Request, res: Response) => {
  try {
    const { itemName, startDate, endDate, grade, unit } = req.query as PriceQuery & { unit?: string };

    if (!itemName || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        error: '품목명, 시작일, 종료일은 필수입니다.',
      });
    }

    const where: any = {
      itemName: {
        contains: itemName,
      },
      date: {
        gte: new Date(startDate),
        lte: new Date(endDate),
      },
    };

    if (grade) {
      where.grade = grade;
    }

    if (unit) {
      where.unit = unit;
    }

    const prices = await prisma.price.findMany({
      where,
      orderBy: {
        date: 'asc',
      },
    });

    // 날짜별로 그룹화
    const trendData = prices.reduce((acc: any, price) => {
      const dateKey = price.date.toISOString().split('T')[0];
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(price);
      return acc;
    }, {});

    res.json({
      success: true,
      data: trendData,
    });
  } catch (error) {
    console.error('Error fetching price trend:', error);
    res.status(500).json({
      success: false,
      error: '가격 추이를 불러오는 중 오류가 발생했습니다.',
    });
  }
};

// 엑셀 다운로드
export const exportPrices = async (req: Request, res: Response) => {
  try {
    const { date, itemName, startDate, endDate } = req.query as PriceQuery;

    const where: any = {};

    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      where.date = {
        gte: start,
        lte: end,
      };
    } else if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    if (itemName) {
      where.itemName = {
        contains: itemName,
      };
    }

    const prices = await prisma.price.findMany({
      where,
      orderBy: [
        { date: 'desc' },
        { itemName: 'asc' },
      ],
    });

    // 엑셀 데이터 변환
    const excelData = prices.map((price) => ({
      품목명: price.itemName,
      기준단위: price.unit,
      등급: price.grade,
      평균가: price.price,
      날짜: price.date.toISOString().split('T')[0],
    }));

    // 워크북 생성
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);
    XLSX.utils.book_append_sheet(wb, ws, '가격정보');

    // 버퍼로 변환
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    // 파일명 생성
    const filename = `가락시장_가격정보_${date || `${startDate}_${endDate}`}.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
    res.send(buffer);
  } catch (error) {
    console.error('Error exporting prices:', error);
    res.status(500).json({
      success: false,
      error: '엑셀 파일을 생성하는 중 오류가 발생했습니다.',
    });
  }
};

