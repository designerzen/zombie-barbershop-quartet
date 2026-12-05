package controller 
{
	import flash.system.ApplicationDomain;
	import flash.utils.ByteArray;
	import flash.geom.*;
	
	public class AutoCorrelator
	{
		private var _memPrev: ByteArray = null;
		private var _mem: ByteArray = null;
		
		// Handle memory in fancy new ways :
		public function detectPitch(bytes: ByteArray, max: int, minOffset: int, maxOffset: int): Point
		{
			const MAX_ENERGY:Number = 0.1;
			var halfMax: int = max >> 1;
			var index: int = 0;
			var byteIndex: int = 0;
			var energy: Number = 0;
			var hfEnergy: Number = 0;
			
			var offset: Number = minOffset;
			var byteOffset: int = 0;
			var selfDifference: Number = 0;
			
			
			fastSelectMem(bytes);
		
			while(index < max){
				//calculate rectified signal level
				byteIndex = index << 2;//convert float index into byte address?
				energy = energy + Math.abs(fastGetFloat(byteIndex));
				++index;
			}
			energy = energy / max;
			if ( energy < MAX_ENERGY )
			{
				//level is too low?
				fastDeselectMem();
				return new Point();
			}
		
			index = 0;
			while(index < halfMax){
				byteIndex = index << 2;//loc2*4//convert byte address into float address?
				hfEnergy = hfEnergy + Math.abs(fastGetFloat(byteIndex) - fastGetFloat(byteIndex+4));
				++index;
			}
			if(hfEnergy == 0){
				//go home and pretend like it never happened?
				fastDeselectMem();
				return new Point();
			}
			
			var minForMatch: Number = hfEnergy;//hfEnergy*4;			
			
			while(offset < maxOffset){
				byteOffset = offset << 2;//convert float index to bytearray address
				selfDifference = 0;
				index = 0;
				while(index < halfMax){
					//calculate autocorrelation for a particular value of loc6
					byteIndex = index << 2;//convert float index to bytearray address
					selfDifference = selfDifference + Math.abs(fastGetFloat(byteIndex) - fastGetFloat(byteIndex+byteOffset));
					++index;
				}
				if(selfDifference < minForMatch){
					fastDeselectMem();
					return new Point(offset + selfDifference / hfEnergy, 1 - (selfDifference/minForMatch));
					//return ;
				}
				++offset;
			}
			//didn't find a correlation!
			fastDeselectMem();
			return new Point();
		}
		
		private function fastSelectMem(bytes: ByteArray): void
		{
			_mem = bytes;
			_memPrev = ApplicationDomain.currentDomain.domainMemory;
			ApplicationDomain.currentDomain.domainMemory = _mem;
		}
		
		private function fastDeselectMem(): void
		{
			ApplicationDomain.currentDomain.domainMemory = _memPrev;
			_memPrev = null;
			_mem = null;
		}
		
		private function fastGetFloat(i: int): Number
		{
			_mem.position = i;
			return _mem.readFloat();
		}
	}
}