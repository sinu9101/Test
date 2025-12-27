import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 모든 품목 목록 (가나다 순)
export const getItems = async (req: Request, res: Response) => {
  try {
    const items = await prisma.item.findMany({
      orderBy: {
        name: 'asc',
      },
      include: {
        _count: {
          select: { prices: true },
        },
      },
    });

    res.json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).json({
      success: false,
      error: '품목 정보를 불러오는 중 오류가 발생했습니다.',
    });
  }
};

// 품목 검색
export const searchItems = async (req: Request, res: Response) => {
  try {
    const { q } = req.query;

    if (!q || typeof q !== 'string') {
      return res.status(400).json({
        success: false,
        error: '검색어를 입력해주세요.',
      });
    }

    const items = await prisma.item.findMany({
      where: {
        name: {
          contains: q,
        },
      },
      orderBy: {
        name: 'asc',
      },
      take: 50,
    });

    res.json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    console.error('Error searching items:', error);
    res.status(500).json({
      success: false,
      error: '품목 검색 중 오류가 발생했습니다.',
    });
  }
};

// 인기 검색어 (가장 많이 조회된 품목)
export const getPopularItems = async (req: Request, res: Response) => {
  try {
    // 최근 7일간 가장 많이 조회된 품목
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const popularItems = await prisma.price.groupBy({
      by: ['itemName'],
      where: {
        date: {
          gte: sevenDaysAgo,
        },
      },
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: 10,
    });

    res.json({
      success: true,
      data: popularItems.map((item) => ({
        name: item.itemName,
        count: item._count.id,
      })),
    });
  } catch (error) {
    console.error('Error fetching popular items:', error);
    res.status(500).json({
      success: false,
      error: '인기 검색어를 불러오는 중 오류가 발생했습니다.',
    });
  }
};

